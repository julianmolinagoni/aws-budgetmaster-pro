import React, { useState, useRef, useCallback } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  CameraAlt,
  Close,
  FlipCameraAndroid,
  PhotoCamera,
  Upload
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { CameraCapture as CameraCaptureType, UploadProgress } from '../types';
import { apiService } from '../services/api';
import toast from 'react-hot-toast';

interface CameraCaptureProps {
  open: boolean;
  onClose: () => void;
  onUploadComplete: (receiptId: string) => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({
  open,
  onClose,
  onUploadComplete
}) => {
  const [capturedImage, setCapturedImage] = useState<CameraCaptureType | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize camera
  const startCamera = useCallback(async () => {
    try {
      setCameraError(null);
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      });

      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Camera error:', error);
      setCameraError('Unable to access camera. Please check permissions.');
    }
  }, [facingMode]);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  // Capture photo from camera
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `receipt-${Date.now()}.jpg`, {
          type: 'image/jpeg'
        });
        
        const preview = canvas.toDataURL('image/jpeg', 0.8);
        
        setCapturedImage({ file, preview });
        stopCamera();
      }
    }, 'image/jpeg', 0.8);
  }, [stopCamera]);

  // Handle file drop/selection
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const preview = URL.createObjectURL(file);
      setCapturedImage({ file, preview });
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png']
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024 // 10MB
  });

  // Upload receipt
  const uploadReceipt = async () => {
    if (!capturedImage) return;

    setIsUploading(true);
    setUploadProgress({
      receiptId: '',
      progress: 0,
      status: 'uploading'
    });

    try {
      const result = await apiService.uploadReceipt(capturedImage.file);
      
      setUploadProgress({
        receiptId: result.receiptId,
        progress: 100,
        status: 'processing'
      });

      toast.success('Receipt uploaded successfully! Processing...');
      onUploadComplete(result.receiptId);
      handleClose();

    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload receipt. Please try again.');
      setUploadProgress(prev => prev ? { ...prev, status: 'failed' } : null);
    } finally {
      setIsUploading(false);
    }
  };

  // Handle dialog close
  const handleClose = () => {
    stopCamera();
    setCapturedImage(null);
    setCameraError(null);
    setUploadProgress(null);
    onClose();
  };

  // Toggle camera facing mode
  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  // Start camera when dialog opens
  React.useEffect(() => {
    if (open && !capturedImage) {
      startCamera();
    }
    
    return () => {
      if (!open) {
        stopCamera();
      }
    };
  }, [open, capturedImage, startCamera, stopCamera]);

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      fullScreen={window.innerWidth < 600}
    >
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Scan Receipt</Typography>
          <IconButton onClick={handleClose}>
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent>
        {cameraError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {cameraError}
          </Alert>
        )}

        {!capturedImage ? (
          <Box>
            {/* Camera View */}
            <Box
              sx={{
                position: 'relative',
                width: '100%',
                height: 300,
                bgcolor: 'black',
                borderRadius: 1,
                overflow: 'hidden',
                mb: 2
              }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
              
              <IconButton
                onClick={toggleCamera}
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  bgcolor: 'rgba(0,0,0,0.5)',
                  color: 'white'
                }}
              >
                <FlipCameraAndroid />
              </IconButton>
            </Box>

            {/* Camera Controls */}
            <Box display="flex" justifyContent="center" gap={2} mb={2}>
              <Button
                variant="contained"
                size="large"
                onClick={capturePhoto}
                startIcon={<PhotoCamera />}
                disabled={!!cameraError}
              >
                Capture
              </Button>
            </Box>

            {/* File Drop Zone */}
            <Box
              {...getRootProps()}
              sx={{
                border: '2px dashed',
                borderColor: isDragActive ? 'primary.main' : 'grey.300',
                borderRadius: 1,
                p: 3,
                textAlign: 'center',
                cursor: 'pointer',
                bgcolor: isDragActive ? 'action.hover' : 'transparent'
              }}
            >
              <input {...getInputProps()} />
              <Upload sx={{ fontSize: 48, color: 'grey.400', mb: 1 }} />
              <Typography variant="body1" gutterBottom>
                {isDragActive
                  ? 'Drop the receipt image here'
                  : 'Or drag & drop a receipt image here'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Supports JPG, PNG up to 10MB
              </Typography>
            </Box>
          </Box>
        ) : (
          <Box>
            {/* Preview */}
            <Box
              sx={{
                width: '100%',
                height: 300,
                borderRadius: 1,
                overflow: 'hidden',
                mb: 2
              }}
            >
              <img
                src={capturedImage.preview}
                alt="Receipt preview"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain'
                }}
              />
            </Box>

            {/* Upload Progress */}
            {uploadProgress && (
              <Box sx={{ mb: 2 }}>
                <Box display="flex" alignItems="center" gap={1}>
                  <CircularProgress size={20} />
                  <Typography variant="body2">
                    {uploadProgress.status === 'uploading' && 'Uploading receipt...'}
                    {uploadProgress.status === 'processing' && 'Processing with AI...'}
                    {uploadProgress.status === 'completed' && 'Processing complete!'}
                    {uploadProgress.status === 'failed' && 'Upload failed'}
                  </Typography>
                </Box>
              </Box>
            )}
          </Box>
        )}

        <canvas ref={canvasRef} style={{ display: 'none' }} />
      </DialogContent>

      <DialogActions>
        {capturedImage && (
          <>
            <Button onClick={() => setCapturedImage(null)}>
              Retake
            </Button>
            <Button
              variant="contained"
              onClick={uploadReceipt}
              disabled={isUploading}
              startIcon={isUploading ? <CircularProgress size={20} /> : <Upload />}
            >
              {isUploading ? 'Uploading...' : 'Upload Receipt'}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default CameraCapture;