// Face Recognition Manager using face-api.js

class FaceRecognitionManager {
    constructor() {
        this.modelsLoaded = false;
        this.modelPath = './models';
        this.detectionOptions = null;
        this.videoElement = null;
        this.canvasElement = null;
        this.isProcessing = false;
        this.recognitionThreshold = 0.6; // Confidence threshold
    }

    // Load face-api.js models
    async loadModels() {
        if (this.modelsLoaded) {
            console.log('Models already loaded');
            return true;
        }

        try {
            showLoading('Loading face recognition models...');

            await Promise.all([
                faceapi.nets.tinyFaceDetector.loadFromUri(this.modelPath),
                faceapi.nets.faceLandmark68Net.loadFromUri(this.modelPath),
                faceapi.nets.faceRecognitionNet.loadFromUri(this.modelPath)
            ]);

            // Set detection options
            this.detectionOptions = new faceapi.TinyFaceDetectorOptions({
                inputSize: 416,
                scoreThreshold: 0.5
            });

            this.modelsLoaded = true;
            hideLoading();
            console.log('Face recognition models loaded successfully');
            return true;
        } catch (error) {
            hideLoading();
            console.error('Failed to load models:', error);
            showNotification('Failed to load face recognition models. Please ensure models are in the /models directory.', 'error');
            return false;
        }
    }

    // Initialize video stream
    async startVideo(videoElementId) {
        this.videoElement = document.getElementById(videoElementId);

        if (!this.videoElement) {
            throw new Error('Video element not found');
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 }
                }
            });

            this.videoElement.srcObject = stream;

            return new Promise((resolve) => {
                this.videoElement.onloadedmetadata = () => {
                    this.videoElement.play();
                    resolve();
                };
            });
        } catch (error) {
            console.error('Failed to start video:', error);
            throw new Error('Camera access denied or unavailable');
        }
    }

    // Stop video stream
    stopVideo() {
        if (this.videoElement && this.videoElement.srcObject) {
            const tracks = this.videoElement.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            this.videoElement.srcObject = null;
        }
    }

    // Setup canvas for face detection visualization
    setupCanvas(canvasElementId) {
        this.canvasElement = document.getElementById(canvasElementId);

        if (!this.canvasElement || !this.videoElement) {
            return;
        }

        // Match canvas size to video
        this.canvasElement.width = this.videoElement.videoWidth;
        this.canvasElement.height = this.videoElement.videoHeight;
    }

    // Capture face descriptors from video
    async captureFaceDescriptors(numSamples = 5) {
        if (!this.modelsLoaded) {
            await this.loadModels();
        }

        if (!this.videoElement) {
            throw new Error('Video not initialized');
        }

        const descriptors = [];
        const captureDelay = 500; // ms between captures

        showLoading(`Capturing face samples (0/${numSamples})...`);

        for (let i = 0; i < numSamples; i++) {
            await new Promise(resolve => setTimeout(resolve, captureDelay));

            const detection = await faceapi
                .detectSingleFace(this.videoElement, this.detectionOptions)
                .withFaceLandmarks()
                .withFaceDescriptor();

            if (detection) {
                descriptors.push(Array.from(detection.descriptor));
                showLoading(`Capturing face samples (${i + 1}/${numSamples})...`);

                // Visual feedback
                if (this.canvasElement) {
                    const canvas = this.canvasElement;
                    const ctx = canvas.getContext('2d');
                    ctx.clearRect(0, 0, canvas.width, canvas.height);

                    // Draw detection box
                    const box = detection.detection.box;
                    ctx.strokeStyle = '#4CAF50';
                    ctx.lineWidth = 3;
                    ctx.strokeRect(box.x, box.y, box.width, box.height);

                    // Draw capture indicator
                    ctx.fillStyle = '#4CAF50';
                    ctx.font = '20px Arial';
                    ctx.fillText(`${i + 1}/${numSamples}`, box.x, box.y - 10);
                }
            } else {
                showNotification('No face detected. Please position your face clearly.', 'warning');
                i--; // Retry this sample
            }
        }

        hideLoading();

        if (descriptors.length < numSamples * 0.6) {
            throw new Error('Failed to capture enough face samples');
        }

        return descriptors;
    }

    // Detect and recognize face in video
    async recognizeFace(userDescriptors) {
        if (!this.modelsLoaded) {
            await this.loadModels();
        }

        if (!this.videoElement) {
            throw new Error('Video not initialized');
        }

        const detection = await faceapi
            .detectSingleFace(this.videoElement, this.detectionOptions)
            .withFaceLandmarks()
            .withFaceDescriptor();

        if (!detection) {
            return null;
        }

        // Compare with stored descriptors
        const distances = userDescriptors.map(descriptor =>
            faceapi.euclideanDistance(descriptor, detection.descriptor)
        );

        const minDistance = Math.min(...distances);
        const confidence = 1 - minDistance;

        // Draw detection on canvas
        if (this.canvasElement) {
            const canvas = this.canvasElement;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const box = detection.detection.box;
            const isMatch = confidence >= this.recognitionThreshold;

            ctx.strokeStyle = isMatch ? '#4CAF50' : '#F44336';
            ctx.lineWidth = 3;
            ctx.strokeRect(box.x, box.y, box.width, box.height);

            ctx.fillStyle = isMatch ? '#4CAF50' : '#F44336';
            ctx.font = '16px Arial';
            ctx.fillText(
                `Confidence: ${(confidence * 100).toFixed(1)}%`,
                box.x,
                box.y - 10
            );
        }

        return {
            detected: true,
            confidence: confidence,
            isMatch: confidence >= this.recognitionThreshold,
            box: detection.detection.box
        };
    }

    // Continuous face recognition loop
    async startRecognitionLoop(userDescriptors, onRecognition) {
        if (!this.modelsLoaded) {
            await this.loadModels();
        }

        this.isProcessing = true;

        const processFrame = async () => {
            if (!this.isProcessing) return;

            try {
                const result = await this.recognizeFace(userDescriptors);

                if (result && onRecognition) {
                    onRecognition(result);
                }
            } catch (error) {
                console.error('Recognition error:', error);
            }

            // Continue loop
            if (this.isProcessing) {
                requestAnimationFrame(processFrame);
            }
        };

        processFrame();
    }

    // Stop recognition loop
    stopRecognitionLoop() {
        this.isProcessing = false;
    }

    // Match face against all registered users
    async matchAgainstUsers() {
        if (!this.modelsLoaded) {
            await this.loadModels();
        }

        if (!this.videoElement) {
            throw new Error('Video not initialized');
        }

        const detection = await faceapi
            .detectSingleFace(this.videoElement, this.detectionOptions)
            .withFaceLandmarks()
            .withFaceDescriptor();

        if (!detection) {
            return { matched: false, user: null, confidence: 0 };
        }

        // Get all active users
        const users = await db.getActiveUsers();

        if (users.length === 0) {
            return { matched: false, user: null, confidence: 0 };
        }

        // Find best match
        let bestMatch = null;
        let bestConfidence = 0;

        for (const user of users) {
            if (!user.faceDescriptors || user.faceDescriptors.length === 0) {
                continue;
            }

            const distances = user.faceDescriptors.map(descriptor =>
                faceapi.euclideanDistance(descriptor, detection.descriptor)
            );

            const minDistance = Math.min(...distances);
            const confidence = 1 - minDistance;

            if (confidence > bestConfidence && confidence >= this.recognitionThreshold) {
                bestConfidence = confidence;
                bestMatch = user;
            }
        }

        // Draw detection on canvas
        if (this.canvasElement) {
            const canvas = this.canvasElement;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const box = detection.detection.box;
            const isMatch = bestMatch !== null;

            ctx.strokeStyle = isMatch ? '#4CAF50' : '#F44336';
            ctx.lineWidth = 3;
            ctx.strokeRect(box.x, box.y, box.width, box.height);

            if (isMatch) {
                ctx.fillStyle = '#4CAF50';
                ctx.font = '16px Arial';
                ctx.fillText(bestMatch.name, box.x, box.y - 30);
                ctx.fillText(
                    `Confidence: ${(bestConfidence * 100).toFixed(1)}%`,
                    box.x,
                    box.y - 10
                );
            }
        }

        return {
            matched: bestMatch !== null,
            user: bestMatch,
            confidence: bestConfidence
        };
    }

    // Take a snapshot from video
    takeSnapshot() {
        if (!this.videoElement) {
            throw new Error('Video not initialized');
        }

        const canvas = document.createElement('canvas');
        canvas.width = this.videoElement.videoWidth;
        canvas.height = this.videoElement.videoHeight;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(this.videoElement, 0, 0);

        return canvas.toDataURL('image/jpeg');
    }

    // Cleanup
    cleanup() {
        this.stopVideo();
        this.stopRecognitionLoop();

        if (this.canvasElement) {
            const ctx = this.canvasElement.getContext('2d');
            ctx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
        }
    }
}

// Global face recognition manager instance
const faceRecognition = new FaceRecognitionManager();
