# Automatic Attendance Marker - High Fidelity Prototype

## Overview
A dual-verification attendance system using GPS geofencing and facial recognition.

## Features
- GPS-based boundary detection for partial attendance
- Face recognition for full attendance verification
- Admin dashboard for user and attendance management
- Real-time attendance tracking

## Technology Stack
- HTML5, CSS3, JavaScript (ES6+)
- IndexedDB for local data storage
- face-api.js for facial recognition
- Geolocation API for GPS tracking

## Setup Instructions

### 1. Download face-api.js Models
Download the following models and place them in the `models/` directory:
- tiny_face_detector
- face_landmark_68
- face_recognition

Models can be downloaded from: https://github.com/justadudewhohacks/face-api.js/tree/master/weights

### 2. Run Local Server
Since the app uses camera and requires HTTPS/localhost, run a local server:

```bash
# Using Python 3
python -m http.server 8000

# Or using Node.js http-server
npx http-server -p 8000
```

### 3. Access the Application
Open your browser and navigate to:
```
http://localhost:8000
```

## Application Flow

### Initial Setup (Admin)
1. Navigate to **Setup** page
2. Define organization boundaries by clicking on the map
3. Save boundary configuration

### User Registration
1. Go to **Register** page
2. Fill in user details
3. Allow camera access
4. Capture face samples (5-10 images)
5. Submit registration

### Attendance Marking
1. **Partial Attendance**: User enters organization boundaries (automatic GPS detection)
2. **Full Attendance**: User verifies face at entrance camera

### Admin Dashboard
- View all registered users
- Monitor real-time attendance
- View attendance history
- Export reports

## Project Structure
```
Attendance-automation/
├── index.html              # Landing page
├── setup.html              # Boundary configuration
├── register.html           # User registration
├── user-dashboard.html     # User attendance view
├── entrance.html           # Face verification at entrance
├── admin.html              # Admin dashboard
├── css/
│   └── style.css          # Global styles
├── js/
│   ├── db.js              # IndexedDB operations
│   ├── geofence.js        # GPS and geofencing logic
│   ├── faceRecognition.js # Face-api.js integration
│   ├── attendance.js      # Attendance marking logic
│   └── utils.js           # Utility functions
├── models/                 # face-api.js model files
└── requirements.md         # Detailed requirements

```

## Browser Requirements
- Modern browser with ES6 support
- Camera access permission
- Location/GPS access permission
- IndexedDB support

## Notes for Prototype
- This is a high-fidelity prototype for demonstration
- Magnetic lock is simulated with visual indicators
- Best tested on localhost or HTTPS
- Camera and GPS permissions required
