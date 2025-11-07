// Geofencing and GPS Location Manager

class GeofenceManager {
    constructor() {
        this.watchId = null;
        this.currentLocation = null;
        this.isMonitoring = false;
        this.checkInterval = 30000; // Check every 30 seconds
        this.callbacks = {
            onEnter: null,
            onExit: null,
            onLocationUpdate: null
        };
    }

    // Start monitoring location
    async startMonitoring(callbacks = {}) {
        this.callbacks = { ...this.callbacks, ...callbacks };

        if (!navigator.geolocation) {
            throw new Error('Geolocation is not supported by this browser');
        }

        try {
            // Get initial location
            this.currentLocation = await getCurrentLocation();

            if (this.callbacks.onLocationUpdate) {
                this.callbacks.onLocationUpdate(this.currentLocation);
            }

            // Start watching location
            this.watchId = navigator.geolocation.watchPosition(
                (position) => this.handleLocationUpdate(position),
                (error) => this.handleLocationError(error),
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 30000
                }
            );

            this.isMonitoring = true;
            console.log('Geofence monitoring started');
        } catch (error) {
            console.error('Failed to start monitoring:', error);
            throw error;
        }
    }

    // Stop monitoring location
    stopMonitoring() {
        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
            this.isMonitoring = false;
            console.log('Geofence monitoring stopped');
        }
    }

    // Handle location update
    handleLocationUpdate(position) {
        const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp
        };

        const previousLocation = this.currentLocation;
        this.currentLocation = newLocation;

        if (this.callbacks.onLocationUpdate) {
            this.callbacks.onLocationUpdate(newLocation);
        }

        // Check geofence status
        this.checkGeofenceStatus(previousLocation, newLocation);
    }

    // Handle location error
    handleLocationError(error) {
        console.error('Location error:', error);

        let errorMessage = 'Location error: ';
        switch(error.code) {
            case error.PERMISSION_DENIED:
                errorMessage += 'Permission denied';
                break;
            case error.POSITION_UNAVAILABLE:
                errorMessage += 'Position unavailable';
                break;
            case error.TIMEOUT:
                errorMessage += 'Request timeout';
                break;
            default:
                errorMessage += 'Unknown error';
        }

        showNotification(errorMessage, 'error');
    }

    // Check if location changed geofence status
    async checkGeofenceStatus(previousLocation, currentLocation) {
        const boundary = await db.getActiveBoundary();

        if (!boundary) {
            console.log('No active boundary configured');
            return;
        }

        const wasInside = previousLocation ?
            this.isInsideGeofence(previousLocation, boundary) : false;
        const isInside = this.isInsideGeofence(currentLocation, boundary);

        if (!wasInside && isInside && this.callbacks.onEnter) {
            this.callbacks.onEnter(currentLocation, boundary);
        } else if (wasInside && !isInside && this.callbacks.onExit) {
            this.callbacks.onExit(currentLocation, boundary);
        }
    }

    // Check if point is inside geofence
    isInsideGeofence(location, boundary) {
        if (!boundary || !boundary.points || boundary.points.length === 0) {
            return false;
        }

        // If only one point, use radius-based detection
        if (boundary.points.length === 1) {
            const distance = getDistanceInMeters(
                location.lat,
                location.lng,
                boundary.points[0].lat,
                boundary.points[0].lng
            );
            return distance <= boundary.radius;
        }

        // Use point-in-polygon algorithm for multiple points
        return this.pointInPolygon(location, boundary.points);
    }

    // Point in polygon algorithm (Ray casting)
    pointInPolygon(point, polygon) {
        let inside = false;
        const x = point.lat;
        const y = point.lng;

        for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
            const xi = polygon[i].lat;
            const yi = polygon[i].lng;
            const xj = polygon[j].lat;
            const yj = polygon[j].lng;

            const intersect = ((yi > y) !== (yj > y)) &&
                (x < (xj - xi) * (y - yi) / (yj - yi) + xi);

            if (intersect) inside = !inside;
        }

        return inside;
    }

    // Get distance to boundary
    async getDistanceToBoundary(location) {
        const boundary = await db.getActiveBoundary();

        if (!boundary || !boundary.points || boundary.points.length === 0) {
            return null;
        }

        // Calculate minimum distance to any boundary point
        let minDistance = Infinity;

        for (const point of boundary.points) {
            const distance = getDistanceInMeters(
                location.lat,
                location.lng,
                point.lat,
                point.lng
            );
            minDistance = Math.min(minDistance, distance);
        }

        return minDistance;
    }

    // Get boundary center point
    getBoundaryCenter(boundary) {
        if (!boundary || !boundary.points || boundary.points.length === 0) {
            return null;
        }

        const sumLat = boundary.points.reduce((sum, p) => sum + p.lat, 0);
        const sumLng = boundary.points.reduce((sum, p) => sum + p.lng, 0);

        return {
            lat: sumLat / boundary.points.length,
            lng: sumLng / boundary.points.length
        };
    }

    // Calculate polygon area (approximation for small areas)
    calculatePolygonArea(points) {
        if (points.length < 3) return 0;

        let area = 0;
        for (let i = 0; i < points.length; i++) {
            const j = (i + 1) % points.length;
            area += points[i].lat * points[j].lng;
            area -= points[j].lat * points[i].lng;
        }
        area = Math.abs(area) / 2;

        // Convert to square meters (rough approximation)
        const metersPerDegree = 111320;
        return area * metersPerDegree * metersPerDegree;
    }

    // Get current location synchronously (if available)
    getCurrentLocation() {
        return this.currentLocation;
    }

    // Check if currently inside boundary
    async isCurrentlyInside() {
        if (!this.currentLocation) {
            return false;
        }

        const boundary = await db.getActiveBoundary();
        if (!boundary) {
            return false;
        }

        return this.isInsideGeofence(this.currentLocation, boundary);
    }
}

// Location visualization helper
class LocationVisualizer {
    constructor(mapElementId) {
        this.mapElement = document.getElementById(mapElementId);
        this.markers = [];
        this.polygon = null;
    }

    // Initialize map (simple canvas-based map)
    initMap(center = { lat: 0, lng: 0 }, zoom = 15) {
        if (!this.mapElement) {
            console.error('Map element not found');
            return;
        }

        this.mapElement.innerHTML = `
            <div class="map-container">
                <div class="map-canvas" id="map-canvas"></div>
                <div class="map-controls">
                    <button id="zoom-in" class="map-btn">+</button>
                    <button id="zoom-out" class="map-btn">-</button>
                    <button id="recenter" class="map-btn">⊙</button>
                </div>
                <div class="map-info">
                    <div id="current-coords">Lat: ${center.lat.toFixed(6)}, Lng: ${center.lng.toFixed(6)}</div>
                </div>
            </div>
        `;

        this.setupControls();
    }

    // Setup map controls
    setupControls() {
        const zoomIn = document.getElementById('zoom-in');
        const zoomOut = document.getElementById('zoom-out');
        const recenter = document.getElementById('recenter');

        if (zoomIn) zoomIn.onclick = () => this.zoom(1);
        if (zoomOut) zoomOut.onclick = () => this.zoom(-1);
        if (recenter) recenter.onclick = () => this.recenterMap();
    }

    // Add marker to map
    addMarker(location, label = '') {
        this.markers.push({ location, label });
        this.renderMarkers();
    }

    // Remove all markers
    clearMarkers() {
        this.markers = [];
        this.renderMarkers();
    }

    // Draw polygon
    drawPolygon(points) {
        this.polygon = points;
        this.renderPolygon();
    }

    // Clear polygon
    clearPolygon() {
        this.polygon = null;
        this.renderPolygon();
    }

    // Render markers (simplified)
    renderMarkers() {
        // This is a simplified version - in production, use a proper map library
        const canvas = document.getElementById('map-canvas');
        if (!canvas) return;

        // Update map info
        if (this.markers.length > 0) {
            const lastMarker = this.markers[this.markers.length - 1];
            const coordsDiv = document.getElementById('current-coords');
            if (coordsDiv) {
                coordsDiv.textContent = `Lat: ${lastMarker.location.lat.toFixed(6)}, Lng: ${lastMarker.location.lng.toFixed(6)}`;
            }
        }
    }

    // Render polygon (simplified)
    renderPolygon() {
        // Simplified - use proper map library in production
    }

    // Zoom controls
    zoom(delta) {
        console.log('Zoom:', delta);
        // Implement zoom logic
    }

    // Recenter map
    recenterMap() {
        console.log('Recenter map');
        // Implement recenter logic
    }

    // Update current location marker
    updateCurrentLocation(location) {
        // Remove previous current location marker
        this.markers = this.markers.filter(m => m.label !== 'Current Location');

        // Add new current location marker
        this.addMarker(location, 'Current Location');
    }
}

// Global geofence manager instance
const geofenceManager = new GeofenceManager();
