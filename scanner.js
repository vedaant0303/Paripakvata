// Document Scanner Functionality
class DocumentScanner {
    constructor() {
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.scannerContainer = document.getElementById('scannerContainer');
        this.scannerVideo = document.getElementById('scannerVideo');
        this.scannerCanvas = document.getElementById('scannerCanvas');
        this.scanResultModal = document.getElementById('scanResultModal');
        this.scannedImagePreview = document.getElementById('scannedImagePreview');
        
        this.initScanner();
    }
    
    initScanner() {
        // Camera scanner
        document.getElementById('openCameraBtn')?.addEventListener('click', () => this.openCameraScanner());
        
        // File upload
        document.getElementById('uploadFromDeviceBtn')?.addEventListener('click', () => this.uploadFromDevice());
        this.uploadArea?.addEventListener('click', () => this.fileInput.click());
        
        // Drag and drop
        this.uploadArea?.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadArea.style.backgroundColor = 'rgba(255, 133, 162, 0.2)';
        });
        
        this.uploadArea?.addEventListener('dragleave', () => {
            this.uploadArea.style.backgroundColor = '';
        });
        
        this.uploadArea?.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadArea.style.backgroundColor = '';
            this.handleDroppedFiles(e.dataTransfer.files);
        });
        
        // Capture and save
        document.getElementById('captureBtn')?.addEventListener('click', () => this.captureScan());
        document.getElementById('saveScanBtn')?.addEventListener('click', () => this.saveScannedDocument());
    }
    
    async openCameraScanner() {
        try {
            this.scannerContainer.style.display = 'block';
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment',
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                },
                audio: false
            });
            this.scannerVideo.srcObject = this.stream;
            await this.scannerVideo.play();
        } catch (err) {
            console.error("Error accessing camera:", err);
            alert("Could not access camera. Please check permissions.");
        }
    }
    
    uploadFromDevice() {
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = 'image/*,application/pdf';
        fileInput.onchange = (e) => this.handleSelectedFiles(e.target.files);
        fileInput.click();
    }
    
    handleSelectedFiles(files) {
        if (files.length > 0) {
            this.previewScannedDocument(files[0]);
        }
    }
    
    handleDroppedFiles(files) {
        if (files.length > 0) {
            this.previewScannedDocument(files[0]);
        }
    }
    
    captureScan() {
        // Flash effect
        const flash = document.createElement('div');
        flash.className = 'flash-effect';
        this.scannerVideo.parentNode.appendChild(flash);
        setTimeout(() => flash.remove(), 500);
        
        // Capture image
        const context = this.scannerCanvas.getContext('2d');
        this.scannerCanvas.width = this.scannerVideo.videoWidth;
        this.scannerCanvas.height = this.scannerVideo.videoHeight;
        context.drawImage(this.scannerVideo, 0, 0, this.scannerCanvas.width, this.scannerCanvas.height);
        
        // Preview
        this.scannerCanvas.toBlob(blob => {
            this.previewScannedDocument(blob);
        }, 'image/jpeg', 0.8);
    }
    
    previewScannedDocument(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            this.scannedImagePreview.src = e.target.result;
            this.scanResultModal.style.display = 'flex';
            this.currentScan = file;
        };
        
        if (file instanceof Blob) {
            reader.readAsDataURL(file);
        } else {
            reader.readAsDataURL(file);
        }
    }
    
    saveScannedDocument() {
        if (!this.currentScan) return;
        
        const blob = this.dataURLtoBlob(this.scannedImagePreview.src);
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `document-${timestamp}.jpg`;
        const file = new File([blob], filename, { type: blob.type });
        
        // Add to storage
        this.storeDocument(file, filename);
        
        // Close scanner
        this.scanResultModal.style.display = 'none';
        this.stopCamera();
        this.scannerContainer.style.display = 'none';
    }
    
    storeDocument(file, filename) {
        const documentData = {
            id: Date.now(),
            name: filename,
            date: new Date().toLocaleDateString(),
            type: file.type.includes('pdf') ? 'pdf' : 'image',
            preview: URL.createObjectURL(file),
            file: file
        };
        
        let storedDocuments = JSON.parse(localStorage.getItem('pregnancyDocuments') || '[]');
        storedDocuments.push(documentData);
        localStorage.setItem('pregnancyDocuments', JSON.stringify(storedDocuments));
        
        // Update UI
        if (typeof updateDocumentsGrid === 'function') {
            updateDocumentsGrid(storedDocuments);
        }
        
        alert(`Document "${filename}" saved successfully!`);
    }
    
    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.scannerVideo.srcObject = null;
            this.stream = null;
        }
    }
    
    dataURLtoBlob(dataURL) {
        const arr = dataURL.split(',');
        const mime = arr[0].match(/:(.*?);/)[1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }
        return new Blob([u8arr], { type: mime });
    }
}

// Initialize scanner when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('scannerContainer')) {
        new DocumentScanner();
    }
});