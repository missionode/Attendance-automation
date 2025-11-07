# AttendEase - Setup Guide

## Quick Start Guide

### Prerequisites
- Modern web browser (Chrome, Firefox, Edge, Safari)
- Camera and GPS/location access permissions
- Local web server (Python, Node.js, or similar)

### Step 1: Download Face-API.js Models

The application requires face recognition models from face-api.js. You need to download these models and place them in the `models/` directory.

#### Download Models:
1. Visit: https://github.com/justadudewhohacks/face-api.js/tree/master/weights
2. Download the following model files:
   - **tiny_face_detector_model-weights_manifest.json**
   - **tiny_face_detector_model-shard1**
   - **face_landmark_68_model-weights_manifest.json**
   - **face_landmark_68_model-shard1**
   - **face_recognition_model-weights_manifest.json**
   - **face_recognition_model-shard1**
   - **face_recognition_model-shard2**

3. Place all downloaded files in the `models/` directory of this project

#### Alternative: Using wget or curl
```bash
cd models

# Tiny Face Detector
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/tiny_face_detector_model-weights_manifest.json
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/tiny_face_detector_model-shard1

# Face Landmark 68
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_landmark_68_model-weights_manifest.json
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_landmark_68_model-shard1

# Face Recognition
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_recognition_model-weights_manifest.json
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_recognition_model-shard1
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_recognition_model-shard2
```

### Step 2: Start Local Web Server

Since the application requires camera and location access, it must be served over HTTPS or localhost.

#### Option 1: Using Python 3
```bash
cd /Users/syamnath/Desktop/Projects/Attendance-automation
python3 -m http.server 8000
```

#### Option 2: Using Node.js http-server
```bash
npm install -g http-server
cd /Users/syamnath/Desktop/Projects/Attendance-automation
http-server -p 8000
```

#### Option 3: Using PHP
```bash
cd /Users/syamnath/Desktop/Projects/Attendance-automation
php -S localhost:8000
```

### Step 3: Access the Application

Open your web browser and navigate to:
```
http://localhost:8000
```

### Step 4: Initial Setup Workflow

#### A. Setup Organization Boundaries
1. Go to **Setup** page (http://localhost:8000/setup.html)
2. Allow location access when prompted
3. Walk to different corners of your organization's boundary
4. At each corner:
   - Click "Get Current Location"
   - Click "Add as Boundary Point"
5. After adding 3+ points:
   - Enter a boundary name (e.g., "Main Office")
   - Set radius (default: 50 meters)
   - Click "Save Boundary"

#### B. Register Users
1. Go to **Register** page (http://localhost:8000/register.html)
2. Fill in user details:
   - Full Name
   - Email
   - Employee ID
3. Click "Start Camera" (allow camera access when prompted)
4. Position your face clearly in the frame
5. Click "Capture Face Data"
6. Wait for 5 face samples to be captured
7. Click "Register User"

#### C. Test Attendance Flow
1. **Partial Attendance (GPS-based):**
   - Go to home page and login as a user
   - Go to User Dashboard
   - Click "Start Monitoring"
   - Walk to the organization boundary
   - Partial attendance will be auto-marked when you enter

2. **Full Attendance (Face Verification):**
   - From home page, click "Face Verification (Entrance)"
   - Click "Start Verification"
   - Look at the camera
   - System will verify your face and unlock the door
   - Full attendance will be marked

#### D. Monitor via Admin Dashboard
1. Go to **Admin** page (http://localhost:8000/admin.html)
2. View statistics, manage users, and export reports

## Project Structure

```
Attendance-automation/
├── index.html              # Landing/Login page
├── setup.html              # Boundary configuration
├── register.html           # User registration
├── user-dashboard.html     # User attendance dashboard
├── entrance.html           # Face verification at entrance
├── admin.html              # Admin dashboard
├── css/
│   └── style.css          # Global styles
├── js/
│   ├── db.js              # IndexedDB database
│   ├── geofence.js        # GPS geofencing
│   ├── faceRecognition.js # Face recognition
│   ├── attendance.js      # Attendance logic
│   └── utils.js           # Utility functions
├── models/                 # face-api.js models (download required)
├── requirements.md         # Detailed requirements
├── README.md              # Project overview
└── SETUP.md               # This file
```

## Browser Permissions

The application requires the following permissions:

### Camera Access
- Required for face recognition
- Used in: Registration and Entrance pages
- Grant permission when prompted

### Location/GPS Access
- Required for geofencing
- Used in: Setup and User Dashboard pages
- Grant permission when prompted
- Enable "High Accuracy" mode for best results

### IndexedDB
- Automatically available in modern browsers
- Used for local data storage
- No permission required

## Troubleshooting

### Camera Not Working
- Ensure browser has camera permission
- Check if camera is being used by another application
- Try a different browser (Chrome recommended)
- Ensure you're accessing via localhost or HTTPS

### Location Not Detected
- Enable location services in browser settings
- Enable location services in system settings
- Allow high-accuracy GPS mode
- Try outdoors for better GPS signal

### Face Recognition Models Not Loading
- Ensure all model files are in the `models/` directory
- Check browser console for specific error messages
- Verify model file names match exactly (case-sensitive)
- Clear browser cache and reload

### Attendance Not Marking
- Ensure boundary is configured (Setup page)
- Verify user is registered with face data
- Check if user is within boundary (User Dashboard shows status)
- Ensure location monitoring is started

### IndexedDB Errors
- Clear browser data (IndexedDB) and start fresh
- Check browser console for errors
- Ensure using modern browser with IndexedDB support

## Testing the System

### Test Scenario 1: Complete Workflow
1. Setup boundary with 4 corner points
2. Register a test user with face data
3. Login as the user
4. Start monitoring on dashboard
5. Simulate entering boundary (or actually walk to boundary)
6. Check partial attendance is marked
7. Go to entrance page
8. Verify face
9. Check full attendance is marked
10. View in admin dashboard

### Test Scenario 2: Multiple Users
1. Register 3-5 users
2. Each user marks attendance
3. Admin views all attendance records
4. Export attendance data

### Test Scenario 3: Boundary Accuracy
1. Setup boundary with different point counts (3, 5, 8 points)
2. Test proximity detection
3. Verify accuracy improves with more points

## Browser Compatibility

| Browser | Version | Status |
|---------|---------|--------|
| Chrome  | 90+     | ✅ Fully Supported |
| Firefox | 88+     | ✅ Fully Supported |
| Safari  | 14+     | ✅ Fully Supported |
| Edge    | 90+     | ✅ Fully Supported |

## Performance Tips

1. **Face Recognition:**
   - Ensure good lighting
   - Position face 1-2 feet from camera
   - Avoid extreme angles
   - Remove glasses if possible

2. **GPS Accuracy:**
   - Enable high-accuracy mode
   - Wait for GPS to stabilize (accuracy < 20m)
   - Test outdoors for better signal
   - Add more boundary points for better accuracy

3. **Browser Performance:**
   - Close unnecessary tabs
   - Disable browser extensions if issues occur
   - Use latest browser version

## Data Storage

All data is stored locally in browser's IndexedDB:
- **Users:** Name, email, employee ID, face descriptors
- **Boundaries:** GPS coordinates, radius
- **Attendance:** Date, status, timestamps, location

**Note:** Data is stored per-browser. Clearing browser data will delete all records.

## Security Considerations

This is a **prototype** for demonstration purposes:
- Face descriptors are stored locally (not face images)
- No server-side authentication
- No data encryption
- Not suitable for production without enhancements

For production deployment, consider:
- Server-side storage with encryption
- User authentication system
- HTTPS for all communication
- Regular security audits
- Backup and recovery mechanisms

## Next Steps

After successful setup:
1. Customize boundary for your actual premises
2. Register all employees
3. Test attendance flow with real users
4. Monitor and adjust based on accuracy
5. Plan for production deployment if needed

## Support

For issues or questions:
- Check browser console for error messages
- Review requirements.md for detailed specifications
- Verify all setup steps completed
- Test with different browsers

## License

This is a prototype/demonstration project. Modify and use as needed for your requirements.
