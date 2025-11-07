#!/bin/bash

# Download face-api.js models

echo "Downloading face-api.js models..."

cd models

# Tiny Face Detector
echo "Downloading Tiny Face Detector..."
curl -L -O https://github.com/justadudewhohacks/face-api.js/raw/master/weights/tiny_face_detector_model-weights_manifest.json
curl -L -O https://github.com/justadudewhohacks/face-api.js/raw/master/weights/tiny_face_detector_model-shard1

# Face Landmark 68
echo "Downloading Face Landmark 68..."
curl -L -O https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_landmark_68_model-weights_manifest.json
curl -L -O https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_landmark_68_model-shard1

# Face Recognition
echo "Downloading Face Recognition Model..."
curl -L -O https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_recognition_model-weights_manifest.json
curl -L -O https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_recognition_model-shard1
curl -L -O https://github.com/justadudewhohacks/face-api.js/raw/master/weights/face_recognition_model-shard2

cd ..

echo "✅ All models downloaded successfully!"
echo "You can now run the application."
