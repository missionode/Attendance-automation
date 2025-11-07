# AttendEase - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Download Face Recognition Models (2 minutes)

You need to download face-api.js model files. Two options:

**Option A - Direct Download:**
1. Go to: https://github.com/justadudewhohacks/face-api.js/tree/master/weights
2. Download these 7 files and save to `models/` folder:
   - tiny_face_detector_model-weights_manifest.json
   - tiny_face_detector_model-shard1
   - face_landmark_68_model-weights_manifest.json
   - face_landmark_68_model-shard1
   - face_recognition_model-weights_manifest.json
   - face_recognition_model-shard1
   - face_recognition_model-shard2

**Option B - Using Terminal (faster):**
```bash
cd models
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/tiny_face_detector_model-weights_manifest.json
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/tiny_face_detector_model-shard1
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_landmark_68_model-weights_manifest.json
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_landmark_68_model-shard1
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_recognition_model-weights_manifest.json
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_recognition_model-shard1
wget https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_recognition_model-shard2
cd ..
```

### Step 2: Start the Server (30 seconds)

```bash
# Navigate to project directory
cd /Users/syamnath/Desktop/Projects/Attendance-automation

# Start server (choose one):
python3 -m http.server 8000
# OR
npx http-server -p 8000
```

### Step 3: Open in Browser (30 seconds)

Open: **http://localhost:8000**

### Step 4: Configure Boundary (1 minute)

1. Click **Setup** → Allow location access
2. Click "Get Current Location"
3. Click "Add as Boundary Point" (add 3-4 points)
4. Enter name: "Test Office"
5. Click "Save Boundary"

### Step 5: Register a User (1 minute)

1. Click **Register** → Fill in details
2. Click "Start Camera" → Allow camera access
3. Click "Capture Face Data" (wait for 5 samples)
4. Click "Register User"

### Step 6: Test Attendance (30 seconds)

1. Go **Home** → Select user → "Go to Dashboard"
2. Click "Start Monitoring"
3. Go to **Entrance** (or click from home)
4. Click "Start Verification" → Face the camera
5. See door unlock and full attendance marked!

---

## 🎯 Application Overview

### Pages

| Page | URL | Purpose |
|------|-----|---------|
| **Home** | `/index.html` | Landing page & user login |
| **Setup** | `/setup.html` | Configure organization boundaries |
| **Register** | `/register.html` | Register users with face training |
| **User Dashboard** | `/user-dashboard.html` | Monitor personal attendance |
| **Entrance** | `/entrance.html` | Face verification at door |
| **Admin** | `/admin.html` | Manage users & view reports |

### How It Works

```
1. User enters boundary (GPS detected)
   ↓
2. PARTIAL ATTENDANCE marked automatically
   ↓
3. User goes to entrance camera
   ↓
4. Face recognized
   ↓
5. FULL ATTENDANCE marked + Door unlocks
```

---

## 📋 Key Features

- ✅ GPS-based boundary detection
- ✅ Automatic partial attendance
- ✅ Face recognition verification
- ✅ Dual verification system
- ✅ Admin dashboard with reports
- ✅ Export to CSV/JSON
- ✅ Real-time monitoring
- ✅ Offline-first (IndexedDB)

---

## 🔧 Troubleshooting

**Camera not working?**
- Grant camera permission in browser
- Use Chrome/Firefox (recommended)
- Must use localhost or HTTPS

**Location not detected?**
- Enable location services
- Allow "high accuracy" mode
- Try outdoors for better GPS

**Models not loading?**
- Check all 7 files in `models/` folder
- Verify exact file names (case-sensitive)
- Clear browser cache

**Face not recognized?**
- Ensure good lighting
- Look directly at camera
- Remove glasses
- Re-capture face data

---

## 🎨 Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Database:** IndexedDB (browser-based)
- **Face Recognition:** face-api.js (TensorFlow.js)
- **Location:** Geolocation API
- **No backend required!**

---

## 📊 Demo Workflow

1. **Admin Setup:**
   - Setup → Define 4 boundary points → Save
   - Register → Add 3 users with faces

2. **User Flow:**
   - Login → Start monitoring
   - Enter boundary → Partial marked
   - Entrance → Face verify → Full marked

3. **Admin View:**
   - Admin → See all attendance
   - Export reports
   - Manage users

---

## ⚠️ Important Notes

- This is a **prototype** for demonstration
- Data stored locally in browser (IndexedDB)
- Clearing browser data = losing all records
- Camera requires localhost or HTTPS
- GPS accuracy varies (best outdoors)

---

## 🚀 Production Considerations

For real deployment, add:
- Backend server with database
- User authentication & authorization
- HTTPS everywhere
- Data encryption
- Cloud storage
- Mobile apps (PWA)
- Hardware integration (actual magnetic locks)

---

## 📁 Project Structure

```
Attendance-automation/
├── index.html           # Home/Login
├── setup.html           # Boundary setup
├── register.html        # User registration
├── user-dashboard.html  # User view
├── entrance.html        # Face verification
├── admin.html          # Admin panel
├── css/style.css       # Styles
├── js/
│   ├── db.js           # Database
│   ├── geofence.js     # GPS logic
│   ├── faceRecognition.js # Face AI
│   ├── attendance.js   # Attendance logic
│   └── utils.js        # Helpers
└── models/             # AI models (download)
```

---

## 🆘 Need Help?

1. Check **SETUP.md** for detailed instructions
2. Review **requirements.md** for specifications
3. Check browser console for errors
4. Verify all setup steps completed

---

**Ready to start?** Follow Step 1 above! 🎉
