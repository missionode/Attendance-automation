// Attendance Management System

class AttendanceManager {
    constructor() {
        this.currentUser = null;
        this.isMonitoring = false;
    }

    // Set current user
    setCurrentUser(user) {
        this.currentUser = user;
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Mark partial attendance (GPS-based)
    async markPartialAttendance(userId, location) {
        try {
            // Check if user exists
            const user = await db.getUser(userId);
            if (!user) {
                throw new Error('User not found');
            }

            // Check if attendance already exists for today
            const existingAttendance = await db.getUserTodayAttendance(userId);

            if (existingAttendance) {
                // Update existing attendance if not already marked
                if (existingAttendance.status === 'none') {
                    await db.updateAttendance(existingAttendance.id, {
                        partialMarkedAt: new Date().toISOString(),
                        partialLocation: location,
                        status: 'partial'
                    });

                    showNotification('Partial attendance marked successfully!', 'success');

                    return {
                        success: true,
                        message: 'Partial attendance marked',
                        attendance: await db.getAttendance(existingAttendance.id)
                    };
                } else {
                    return {
                        success: false,
                        message: 'Attendance already marked',
                        attendance: existingAttendance
                    };
                }
            } else {
                // Create new attendance record
                const attendanceId = await db.addAttendance({
                    userId: userId,
                    partialMarkedAt: new Date().toISOString(),
                    partialLocation: location,
                    status: 'partial'
                });

                showNotification('Partial attendance marked successfully!', 'success');

                return {
                    success: true,
                    message: 'Partial attendance marked',
                    attendance: await db.getAttendance(attendanceId)
                };
            }
        } catch (error) {
            console.error('Failed to mark partial attendance:', error);
            showNotification('Failed to mark partial attendance', 'error');
            throw error;
        }
    }

    // Mark full attendance (GPS + Face verification)
    async markFullAttendance(userId, faceVerificationScore) {
        try {
            // Check if user exists
            const user = await db.getUser(userId);
            if (!user) {
                throw new Error('User not found');
            }

            // Check if partial attendance exists
            const existingAttendance = await db.getUserTodayAttendance(userId);

            if (!existingAttendance) {
                throw new Error('Partial attendance not found. Please enter the premises first.');
            }

            if (existingAttendance.status === 'full') {
                return {
                    success: false,
                    message: 'Full attendance already marked',
                    attendance: existingAttendance
                };
            }

            // Update to full attendance
            await db.updateAttendance(existingAttendance.id, {
                fullMarkedAt: new Date().toISOString(),
                faceVerificationScore: faceVerificationScore,
                status: 'full'
            });

            showNotification('Full attendance marked successfully! Door unlocked.', 'success');

            return {
                success: true,
                message: 'Full attendance marked',
                attendance: await db.getAttendance(existingAttendance.id)
            };
        } catch (error) {
            console.error('Failed to mark full attendance:', error);
            showNotification(error.message || 'Failed to mark full attendance', 'error');
            throw error;
        }
    }

    // Get user's today attendance status
    async getUserTodayStatus(userId) {
        const attendance = await db.getUserTodayAttendance(userId);

        if (!attendance) {
            return {
                hasAttendance: false,
                status: 'none',
                partialMarkedAt: null,
                fullMarkedAt: null
            };
        }

        return {
            hasAttendance: true,
            status: attendance.status,
            partialMarkedAt: attendance.partialMarkedAt,
            fullMarkedAt: attendance.fullMarkedAt,
            attendance: attendance
        };
    }

    // Start monitoring attendance (GPS-based)
    async startMonitoring(userId) {
        if (this.isMonitoring) {
            console.log('Already monitoring attendance');
            return;
        }

        const user = await db.getUser(userId);
        if (!user) {
            throw new Error('User not found');
        }

        this.currentUser = user;
        this.isMonitoring = true;

        // Start geofence monitoring
        await geofenceManager.startMonitoring({
            onEnter: async (location, boundary) => {
                console.log('User entered boundary');

                // Check if already marked today
                const status = await this.getUserTodayStatus(userId);

                if (status.status === 'none') {
                    // Mark partial attendance
                    await this.markPartialAttendance(userId, location);
                }
            },
            onExit: (location, boundary) => {
                console.log('User exited boundary');
                // Optional: Handle exit logic
            },
            onLocationUpdate: (location) => {
                // Optional: Update UI with current location
            }
        });

        console.log('Attendance monitoring started');
    }

    // Stop monitoring attendance
    stopMonitoring() {
        if (this.isMonitoring) {
            geofenceManager.stopMonitoring();
            this.isMonitoring = false;
            console.log('Attendance monitoring stopped');
        }
    }

    // Get attendance statistics
    async getStatistics(startDate = null, endDate = null) {
        const allAttendance = await db.getAllAttendance();

        let filteredAttendance = allAttendance;

        if (startDate) {
            filteredAttendance = filteredAttendance.filter(a => a.date >= startDate);
        }

        if (endDate) {
            filteredAttendance = filteredAttendance.filter(a => a.date <= endDate);
        }

        const totalRecords = filteredAttendance.length;
        const fullAttendance = filteredAttendance.filter(a => a.status === 'full').length;
        const partialAttendance = filteredAttendance.filter(a => a.status === 'partial').length;
        const noAttendance = filteredAttendance.filter(a => a.status === 'none').length;

        return {
            total: totalRecords,
            full: fullAttendance,
            partial: partialAttendance,
            none: noAttendance,
            fullPercentage: totalRecords > 0 ? (fullAttendance / totalRecords * 100).toFixed(1) : 0,
            partialPercentage: totalRecords > 0 ? (partialAttendance / totalRecords * 100).toFixed(1) : 0
        };
    }

    // Get today's statistics
    async getTodayStatistics() {
        const todayAttendance = await db.getTodayAttendance();

        const total = todayAttendance.length;
        const full = todayAttendance.filter(a => a.status === 'full').length;
        const partial = todayAttendance.filter(a => a.status === 'partial').length;

        return {
            total,
            full,
            partial,
            fullPercentage: total > 0 ? (full / total * 100).toFixed(1) : 0,
            partialPercentage: total > 0 ? (partial / total * 100).toFixed(1) : 0
        };
    }

    // Get user attendance history
    async getUserHistory(userId, limit = 30) {
        const attendance = await db.getUserAttendance(userId);

        // Sort by date descending
        attendance.sort((a, b) => new Date(b.date) - new Date(a.date));

        return attendance.slice(0, limit);
    }

    // Export attendance data
    async exportAttendance(format = 'csv', startDate = null, endDate = null) {
        const allAttendance = await db.getAllAttendance();
        const users = await db.getAllUsers();

        // Create a map of users for quick lookup
        const userMap = {};
        users.forEach(user => {
            userMap[user.id] = user;
        });

        // Filter by date range
        let filteredAttendance = allAttendance;

        if (startDate) {
            filteredAttendance = filteredAttendance.filter(a => a.date >= startDate);
        }

        if (endDate) {
            filteredAttendance = filteredAttendance.filter(a => a.date <= endDate);
        }

        // Format data for export
        const exportData = filteredAttendance.map(attendance => {
            const user = userMap[attendance.userId];

            return {
                Date: attendance.date,
                EmployeeID: user ? user.employeeId : 'N/A',
                Name: user ? user.name : 'N/A',
                Email: user ? user.email : 'N/A',
                Status: attendance.status,
                PartialMarkedAt: attendance.partialMarkedAt || 'N/A',
                FullMarkedAt: attendance.fullMarkedAt || 'N/A',
                FaceVerificationScore: attendance.faceVerificationScore ?
                    (attendance.faceVerificationScore * 100).toFixed(1) + '%' : 'N/A'
            };
        });

        // Export based on format
        if (format === 'csv') {
            const filename = `attendance_${getTodayDateString()}.csv`;
            exportToCSV(exportData, filename);
        } else if (format === 'json') {
            const filename = `attendance_${getTodayDateString()}.json`;
            exportToJSON(exportData, filename);
        }
    }

    // Manual attendance marking (admin override)
    async manualMarkAttendance(userId, date, status, notes = '') {
        try {
            const user = await db.getUser(userId);
            if (!user) {
                throw new Error('User not found');
            }

            // Check if attendance exists for this date
            const allAttendance = await db.getUserAttendance(userId);
            const existingAttendance = allAttendance.find(a => a.date === date);

            if (existingAttendance) {
                // Update existing
                await db.updateAttendance(existingAttendance.id, {
                    status: status,
                    notes: notes,
                    manuallyMarked: true,
                    manuallyMarkedAt: new Date().toISOString()
                });
            } else {
                // Create new
                await db.addAttendance({
                    userId: userId,
                    date: date,
                    status: status,
                    notes: notes,
                    manuallyMarked: true,
                    manuallyMarkedAt: new Date().toISOString()
                });
            }

            showNotification('Attendance marked manually', 'success');
            return true;
        } catch (error) {
            console.error('Failed to manually mark attendance:', error);
            showNotification('Failed to mark attendance', 'error');
            return false;
        }
    }
}

// Global attendance manager instance
const attendanceManager = new AttendanceManager();
