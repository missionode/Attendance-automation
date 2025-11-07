# Automatic Attendance Marker - Requirements Document

## Project Overview
A dual-verification attendance system that marks attendance based on GPS proximity and facial recognition. The system provides partial attendance when users enter the organization's boundaries and full attendance when they verify their identity via face recognition at the entrance camera.

## Technology Stack
- **Frontend**: HTML, CSS, JavaScript
- **Database**: IndexedDB (Non-relational)
- **Face Recognition**: face-api.js (TensorFlow.js based)
- **Location Services**: Geolocation API (GPS)

## Core Features

### 1. Boundary/Geofencing Setup
**Purpose**: Define the organization's geographical boundaries for attendance marking

**Features**:
- Admin/Setup interface to register multiple boundary points
- GPS coordinate collection for defining perimeter
- Visual map interface to mark boundary points
- Store boundary data in IndexedDB
- Higher accuracy with more boundary points marked
- Calculate if a user is within the defined geofence

**Data Structure**:
```
boundaries: {
  id: string,
  name: string,
  points: [{lat: number, lng: number}],
  radius: number (meters),
  createdAt: timestamp
}
```

### 2. User Registration
**Purpose**: Register users and train their facial data

**Features**:
- User registration form (name, email, employee ID)
- Webcam access for face data capture
- Multiple face samples capture (different angles)
- Face descriptor training using face-api.js
- Store face descriptors in IndexedDB
- User profile management

**Data Structure**:
```
users: {
  id: string,
  name: string,
  email: string,
  employeeId: string,
  faceDescriptors: [array of face descriptors],
  registeredAt: timestamp,
  isActive: boolean
}
```

### 3. GPS Proximity Detection
**Purpose**: Detect when users enter organization boundaries

**Features**:
- Continuous GPS location tracking (when app is active)
- Point-in-polygon algorithm for geofence detection
- Real-time boundary proximity checking
- Trigger partial attendance when inside boundaries
- Visual indicator showing proximity status

**Logic**:
- Check user's current GPS coordinates
- Compare against stored boundary points
- Calculate if user is within defined geofence
- Mark partial attendance automatically

### 4. Face Recognition System
**Purpose**: Verify user identity at entrance

**Features**:
- Webcam/camera access at entrance
- Real-time face detection
- Face matching against stored descriptors
- Confidence score threshold for verification
- Visual feedback (success/failure)
- Simulated magnetic lock indicator

**Components**:
- Face detection using face-api.js models
- Face descriptor comparison
- Threshold-based matching (e.g., 0.6 confidence)
- Door unlock simulation (visual indicator)

### 5. Dual Attendance Marking System

#### Partial Attendance
**Trigger**: GPS proximity detection
**Conditions**:
- User enters defined geofence boundaries
- User is registered in the system
- No time-based restrictions

**Actions**:
- Mark attendance status as "Partial"
- Record timestamp
- Record GPS coordinates
- Show notification to user

#### Full Attendance
**Trigger**: GPS proximity + Face verification
**Conditions**:
- Partial attendance already marked
- Face recognition successful (confidence > threshold)
- User verified at entrance camera

**Actions**:
- Update attendance status to "Full"
- Record face verification timestamp
- Simulate magnetic lock opening
- Show success notification
- Complete attendance record

**Data Structure**:
```
attendance: {
  id: string,
  userId: string,
  date: date,
  partialMarkedAt: timestamp,
  partialLocation: {lat: number, lng: number},
  fullMarkedAt: timestamp,
  status: 'none' | 'partial' | 'full',
  faceVerificationScore: number
}
```

### 6. Admin Dashboard
**Purpose**: Manage users, boundaries, and view attendance records

**Features**:
- User management (view, activate/deactivate)
- Attendance records view (filter by date, user, status)
- Boundary configuration
- Statistics dashboard
  - Total users
  - Today's attendance (partial/full)
  - Attendance trends
- Export attendance data

**Views**:
- User list with status
- Attendance calendar view
- Real-time attendance status
- Boundary map visualization

## User Workflows

### Setup Workflow (Admin)
1. Access boundary setup page
2. Mark multiple GPS points on map
3. Save boundary configuration
4. Register users with face training

### User Registration Workflow
1. Fill registration form
2. Grant camera permission
3. Capture multiple face samples (5-10 images)
4. System trains face model
5. Save user profile with face descriptors

### Attendance Marking Workflow
1. **Partial Attendance**:
   - User enters organization boundaries
   - App detects GPS proximity
   - System marks partial attendance automatically
   - User receives notification

2. **Full Attendance**:
   - User approaches entrance camera
   - Camera captures face
   - System verifies face against stored data
   - On successful match:
     - Mark full attendance
     - Simulate door unlock
     - Show success message

### Admin Monitoring Workflow
1. Access admin dashboard
2. View real-time attendance status
3. Check user attendance history
4. Export reports as needed

## Technical Requirements

### Browser APIs Required
- Geolocation API (GPS access)
- MediaDevices API (webcam access)
- IndexedDB API (local storage)

### Face-api.js Models Needed
- face-landmark-68 model
- face-recognition model
- tiny_face_detector model or ssd_mobilenetv1 model

### IndexedDB Schemas
1. **users** - User profiles with face descriptors
2. **boundaries** - Geofence boundary points
3. **attendance** - Attendance records
4. **settings** - App configuration

### Performance Considerations
- Face detection should run at acceptable FPS (10-15fps)
- GPS check interval: 30 seconds (configurable)
- Face descriptor comparison: < 500ms
- IndexedDB queries optimized with indexes

### Security Considerations
- Face descriptors stored locally (not images)
- No sensitive data in localStorage
- Camera permissions handled properly
- Data validation on all inputs

## Application Pages

1. **index.html** - Landing/Login page
2. **setup.html** - Boundary setup page (admin)
3. **register.html** - User registration page
4. **user-dashboard.html** - User attendance view
5. **entrance.html** - Face verification at entrance
6. **admin.html** - Admin dashboard

## Success Metrics
- Accurate geofence detection (< 10m error)
- Face recognition accuracy > 95%
- Attendance marking < 3 seconds
- Support for 100+ users in IndexedDB
- Responsive UI (< 2s page load)

## Future Enhancements (Out of Scope for Prototype)
- Cloud synchronization
- Multiple organization support
- Mobile app (PWA)
- Actual hardware integration (magnetic locks)
- Attendance reports and analytics
- Leave management
- Integration with HR systems

## Development Phases

### Phase 1: Core Infrastructure
- Project setup
- IndexedDB implementation
- Basic UI templates

### Phase 2: Boundary System
- Boundary setup page
- GPS coordinate storage
- Geofence detection algorithm

### Phase 3: User Management
- User registration
- Face data capture
- Face-api.js integration

### Phase 4: Attendance System
- Partial attendance (GPS)
- Full attendance (GPS + Face)
- Attendance records

### Phase 5: Admin Dashboard
- User management interface
- Attendance viewing
- Statistics and reports

### Phase 6: Testing & Refinement
- End-to-end testing
- UI/UX improvements
- Performance optimization
