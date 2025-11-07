// IndexedDB Database Manager
class AttendanceDB {
    constructor() {
        this.dbName = 'AttendanceSystemDB';
        this.version = 1;
        this.db = null;
    }

    // Initialize database
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Users store
                if (!db.objectStoreNames.contains('users')) {
                    const userStore = db.createObjectStore('users', { keyPath: 'id' });
                    userStore.createIndex('email', 'email', { unique: true });
                    userStore.createIndex('employeeId', 'employeeId', { unique: true });
                    userStore.createIndex('isActive', 'isActive', { unique: false });
                }

                // Boundaries store
                if (!db.objectStoreNames.contains('boundaries')) {
                    const boundaryStore = db.createObjectStore('boundaries', { keyPath: 'id' });
                    boundaryStore.createIndex('name', 'name', { unique: false });
                }

                // Attendance store
                if (!db.objectStoreNames.contains('attendance')) {
                    const attendanceStore = db.createObjectStore('attendance', { keyPath: 'id' });
                    attendanceStore.createIndex('userId', 'userId', { unique: false });
                    attendanceStore.createIndex('date', 'date', { unique: false });
                    attendanceStore.createIndex('status', 'status', { unique: false });
                    attendanceStore.createIndex('userDate', ['userId', 'date'], { unique: false });
                }

                // Settings store
                if (!db.objectStoreNames.contains('settings')) {
                    db.createObjectStore('settings', { keyPath: 'key' });
                }
            };
        });
    }

    // Generic add operation
    async add(storeName, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.add(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Generic update operation
    async update(storeName, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(data);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Generic get operation
    async get(storeName, key) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(key);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Generic get all operation
    async getAll(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Generic delete operation
    async delete(storeName, key) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(key);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Get by index
    async getByIndex(storeName, indexName, value) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const index = store.index(indexName);
            const request = index.get(value);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Get all by index
    async getAllByIndex(storeName, indexName, value) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const index = store.index(indexName);

            // If value is provided, use it; otherwise get all
            const request = value !== undefined ? index.getAll(value) : index.getAll();

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // User-specific methods
    async addUser(userData) {
        const user = {
            id: this.generateId(),
            name: userData.name,
            email: userData.email,
            employeeId: userData.employeeId,
            faceDescriptors: userData.faceDescriptors || [],
            registeredAt: new Date().toISOString(),
            isActive: true
        };
        return await this.add('users', user);
    }

    async updateUser(userId, userData) {
        const user = await this.get('users', userId);
        if (!user) throw new Error('User not found');

        const updatedUser = { ...user, ...userData };
        return await this.update('users', updatedUser);
    }

    async getUser(userId) {
        return await this.get('users', userId);
    }

    async getAllUsers() {
        return await this.getAll('users');
    }

    async getActiveUsers() {
        // Get all users and filter active ones
        const allUsers = await this.getAll('users');
        return allUsers.filter(user => user.isActive === true);
    }

    async getUserByEmail(email) {
        return await this.getByIndex('users', 'email', email);
    }

    async getUserByEmployeeId(employeeId) {
        return await this.getByIndex('users', 'employeeId', employeeId);
    }

    // Boundary-specific methods
    async addBoundary(boundaryData) {
        const boundary = {
            id: this.generateId(),
            name: boundaryData.name,
            points: boundaryData.points,
            radius: boundaryData.radius || 50,
            createdAt: new Date().toISOString()
        };
        return await this.add('boundaries', boundary);
    }

    async updateBoundary(boundaryId, boundaryData) {
        const boundary = await this.get('boundaries', boundaryId);
        if (!boundary) throw new Error('Boundary not found');

        const updatedBoundary = { ...boundary, ...boundaryData };
        return await this.update('boundaries', updatedBoundary);
    }

    async getBoundary(boundaryId) {
        return await this.get('boundaries', boundaryId);
    }

    async getAllBoundaries() {
        return await this.getAll('boundaries');
    }

    async getActiveBoundary() {
        const boundaries = await this.getAll('boundaries');
        return boundaries.length > 0 ? boundaries[0] : null;
    }

    // Attendance-specific methods
    async addAttendance(attendanceData) {
        const attendance = {
            id: this.generateId(),
            userId: attendanceData.userId,
            date: this.getTodayDate(),
            partialMarkedAt: attendanceData.partialMarkedAt || null,
            partialLocation: attendanceData.partialLocation || null,
            fullMarkedAt: attendanceData.fullMarkedAt || null,
            status: attendanceData.status || 'none',
            faceVerificationScore: attendanceData.faceVerificationScore || null
        };
        return await this.add('attendance', attendance);
    }

    async updateAttendance(attendanceId, attendanceData) {
        const attendance = await this.get('attendance', attendanceId);
        if (!attendance) throw new Error('Attendance not found');

        const updatedAttendance = { ...attendance, ...attendanceData };
        return await this.update('attendance', updatedAttendance);
    }

    async getAttendance(attendanceId) {
        return await this.get('attendance', attendanceId);
    }

    async getAllAttendance() {
        return await this.getAll('attendance');
    }

    async getTodayAttendance() {
        return await this.getAllByIndex('attendance', 'date', this.getTodayDate());
    }

    async getUserAttendance(userId) {
        return await this.getAllByIndex('attendance', 'userId', userId);
    }

    async getUserTodayAttendance(userId) {
        const allAttendance = await this.getAll('attendance');
        return allAttendance.find(a => a.userId === userId && a.date === this.getTodayDate());
    }

    async getAttendanceByDate(date) {
        return await this.getAllByIndex('attendance', 'date', date);
    }

    async getAttendanceByStatus(status) {
        return await this.getAllByIndex('attendance', 'status', status);
    }

    // Settings methods
    async setSetting(key, value) {
        const setting = { key, value };
        return await this.update('settings', setting);
    }

    async getSetting(key) {
        const setting = await this.get('settings', key);
        return setting ? setting.value : null;
    }

    // Utility methods
    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    getTodayDate() {
        const today = new Date();
        return today.toISOString().split('T')[0];
    }

    // Clear all data (for testing)
    async clearAll() {
        const stores = ['users', 'boundaries', 'attendance', 'settings'];
        for (const store of stores) {
            const transaction = this.db.transaction([store], 'readwrite');
            const objectStore = transaction.objectStore(store);
            objectStore.clear();
        }
    }
}

// Global database instance
const db = new AttendanceDB();

// Initialize on load
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', async () => {
        try {
            await db.init();
            console.log('Database initialized successfully');
        } catch (error) {
            console.error('Database initialization failed:', error);
        }
    });
}
