import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Upload,
  AlertCircle,
  X,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  CheckCircle,
  XCircle,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DisclaimerNotice } from '../components/common/DisclaimerNotice';
import {
  getModelHealth,
  validateFaceImage,
  type FaceValidationResult,
  type ModelHealth
} from '../services/modelApi';

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const SkinAnalysisPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [fileDetails, setFileDetails] = useState<{
    name: string;
    size: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Camera state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Model and inference state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [modelStatus, setModelStatus] = useState<ModelHealth | null>(null);
  const [faceResult, setFaceResult] = useState<FaceValidationResult | null>(null);

  const analysisSteps = [
    'Preparing the uploaded image...',
    'Sending the image to the local model service...',
    'Running your trained YOLO face detector...',
    'Checking the single-face requirement...',
    'Preparing the validation result...'
  ];

  const qualityChecklist = [
    { title: 'Even Lighting', desc: 'Avoid harsh shadows.' },
    { title: 'Centered Framing', desc: 'Keep the face fully in frame.' },
    { title: 'Natural Appearance', desc: 'Avoid makeup filters and image filters.' },
    { title: 'Sharp Focus', desc: 'Use a clear, non-blurry photograph.' }
  ];

  // Check whether the FastAPI service has loaded the trained model.
  useEffect(() => {
    let active = true;

    const checkModel = async () => {
      try {
        const status = await getModelHealth();
        if (active) {
          setModelStatus(status);
        }
      } catch {
        if (active) {
          setModelStatus(null);
        }
      }
    };

    void checkModel();
    const timer = window.setInterval(() => {
      void checkModel();
    }, 5000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  // Attach the webcam stream after React has rendered the video element.
  useEffect(() => {
    if (!isCameraActive || !videoRef.current || !cameraStreamRef.current) {
      return;
    }

    videoRef.current.srcObject = cameraStreamRef.current;
    void videoRef.current.play().catch(() => {
      setCameraError('Could not start the camera preview. Please upload an image instead.');
    });
  }, [isCameraActive]);

  // Always release the webcam when this page is unmounted.
  useEffect(() => {
    return () => {
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    };
  }, []);

  const stopCamera = () => {
    cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    cameraStreamRef.current = null;

    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }

    setIsCameraActive(false);
  };

  const clearSelectedImage = () => {
    setSelectedImage(null);
    setFileDetails(null);
    setFaceResult(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (file: File) => {
    setErrorMessage(null);
    setFaceResult(null);
    setCameraError(null);

    const extensionIsAllowed = /\.(jpe?g|png|webp)$/i.test(file.name);
    const mimeIsAllowed = ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase());

    if (!mimeIsAllowed && !extensionIsAllowed) {
      setErrorMessage('Use a JPG, PNG, or WebP image.');
      return;
    }

    if (file.size === 0) {
      setErrorMessage('The selected image is empty. Please choose another image.');
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setErrorMessage('Image too large. The maximum supported size is 10 MB.');
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setErrorMessage('Could not read this image. Please choose another file.');
        return;
      }

      setSelectedImage(reader.result);
      setFileDetails({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      });
      stopCamera();
    };

    reader.onerror = () => {
      setErrorMessage('Could not read this image. Please try another file.');
    };

    reader.readAsDataURL(file);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0];
    if (file) {
      handleFileChange(file);
    }
  };

  const startCamera = async () => {
    setCameraError(null);
    setErrorMessage(null);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is unavailable in this browser. Please upload a file instead.');
      return;
    }

    try {
      stopCamera();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      });

      cameraStreamRef.current = stream;
      setIsCameraActive(true);
    } catch (error) {
      console.warn('Camera access unavailable:', error);
      setCameraError('Camera unavailable or permission was denied. Upload a file instead.');
      setIsCameraActive(false);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;

    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      setCameraError('The camera is not ready yet. Please try again.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d');
    if (!context) {
      setCameraError('Could not capture the photograph. Please upload an image instead.');
      return;
    }

    context.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);

    setSelectedImage(dataUrl);
    setFaceResult(null);
    setErrorMessage(null);
    setFileDetails({
      name: 'webcam-capture.jpg',
      size: 'Webcam capture'
    });

    stopCamera();
  };

  const handleAnalyze = async () => {
    if (!selectedImage) {
      setErrorMessage('Please upload or capture an image first.');
      return;
    }

    if (!currentUser) {
      setErrorMessage('Please sign in before running face validation.');
      return;
    }

    if (!modelStatus?.model_loaded) {
      setErrorMessage(
        modelStatus?.error
          ? `The trained model is not ready: ${modelStatus.error}`
          : 'The trained model is not connected. Start the local backend and try again.'
      );
      return;
    }

    setIsAnalyzing(true);
    setAnalysisStep(0);
    setFaceResult(null);
    setErrorMessage(null);

    const timer = window.setInterval(() => {
      setAnalysisStep((previous) =>
        Math.min(previous + 1, analysisSteps.length - 1)
      );
    }, 600);

    try {
      const imageResponse = await fetch(selectedImage);
      if (!imageResponse.ok) {
        throw new Error('Could not prepare the selected image for validation.');
      }

      const imageBlob = await imageResponse.blob();
      const imageName = fileDetails?.name || 'webcam-capture.jpg';
      const extension = imageName.toLowerCase().split('.').pop();

      const inferredType =
        extension === 'png'
          ? 'image/png'
          : extension === 'webp'
            ? 'image/webp'
            : 'image/jpeg';

      const imageType = ALLOWED_IMAGE_TYPES.includes(imageBlob.type)
        ? imageBlob.type
        : inferredType;

      const imageFile = new File(
        [imageBlob],
        imageName,
        { type: imageType }
      );

      const result = await validateFaceImage(imageFile);
      setFaceResult(result);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Face validation failed. Please try again.'
      );
    } finally {
      window.clearInterval(timer);
      setIsAnalyzing(false);
    }
  };

  const openDetailedResult = () => {
    if (!faceResult) return;

    navigate('/analysis/results', {
      state: {
        faceValidation: faceResult,
        sourceImage: selectedImage,
        validatedAt: new Date().toISOString()
      }
    });
  };

  const modelIsReady = modelStatus?.model_loaded === true;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="pb-4 border-b border-[#E6E0D5]">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A8B99F]/20 text-[#34483A] text-xs font-semibold mb-2 border border-[#A8B99F]/40">
          <Camera className="w-3.5 h-3.5 text-[#748A70]" />
          <span>Trained Face Detection</span>
        </div>

        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A]">
          Capture or Upload Your Facial Photograph
        </h1>

        <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
          Your trained model checks that the image contains exactly one detected face.
        </p>
      </div>

      {/* Model connection status */}
      <div className="bg-white rounded-2xl p-4 border border-[#E6E0D5] flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#34483A]">
            Trained Face Detection Model
          </p>
          <p className="text-[11px] text-[#777A70] mt-1 break-words">
            {modelIsReady
              ? `Loaded file: ${modelStatus.model_file} · Task: ${modelStatus.model_task || 'detect'}`
              : modelStatus?.error
                ? `Model error: ${modelStatus.error}`
                : 'Checking connection to the local model service...'}
          </p>
        </div>

        <span
          className={`shrink-0 text-[11px] font-semibold px-3 py-1 rounded-full ${
            modelIsReady
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-rose-50 text-rose-700'
          }`}
        >
          {modelIsReady ? 'Connected' : 'Not ready'}
        </span>
      </div>

      {/* Error alert */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setErrorMessage(null)}
            className="shrink-0"
          >
            <X className="w-4 h-4 text-rose-600" />
          </button>
        </div>
      )}

      {/* Main Upload / Camera Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Upload Container */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs">
            {/* Keep the file input mounted so Replace Photo works after selection. */}
            <input
              type="file"
              ref={fileInputRef}
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) handleFileChange(file);
                // Allows selecting the same file again after removing it.
                event.currentTarget.value = '';
              }}
            />

            {isCameraActive ? (
              <div className="space-y-4 text-center">
                <div className="relative rounded-2xl overflow-hidden bg-black aspect-4/3 max-w-md mx-auto">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-48 h-64 border-2 border-white/60 border-dashed rounded-full" />
                  </div>
                </div>

                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={capturePhoto}
                    className="px-6 py-2.5 rounded-full bg-[#34483A] text-white text-xs font-semibold hover:bg-[#29372D] flex items-center gap-2"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Take Snapshot</span>
                  </button>

                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-4 py-2.5 rounded-full border border-[#DCC9AE] text-xs font-medium text-[#777A70] hover:bg-[#F2EEE5]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : selectedImage ? (
              <div className="space-y-4">
                <div className="relative rounded-2xl overflow-hidden border border-[#E6E0D5] aspect-4/3 max-h-80 mx-auto bg-[#F7F4EC]">
                  <img
                    src={selectedImage}
                    alt="Selected facial photograph preview"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute bottom-2 left-2 right-2 p-2 rounded-xl bg-white/90 backdrop-blur-xs border border-[#E6E0D5] text-[11px] text-[#29372D] flex items-center justify-between gap-2">
                    <span className="truncate max-w-[200px]">{fileDetails?.name}</span>
                    <span className="shrink-0 text-[#777A70]">{fileDetails?.size}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={clearSelectedImage}
                    className="inline-flex items-center gap-1.5 text-xs text-rose-700 hover:text-rose-900 font-medium"
                  >
                    <X className="w-4 h-4" />
                    <span>Remove Photo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 text-xs text-[#748A70] hover:text-[#34483A] font-semibold"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Replace Photo</span>
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center transition-all ${
                  isDragging
                    ? 'border-[#748A70] bg-[#A8B99F]/10'
                    : 'border-[#DCC9AE] bg-[#F7F4EC]/40 hover:bg-[#F7F4EC]'
                }`}
              >
                <div className="w-14 h-14 rounded-full bg-[#A8B99F]/20 text-[#34483A] flex items-center justify-center mx-auto mb-4">
                  <Upload className="w-6 h-6 text-[#748A70]" />
                </div>

                <h3 className="font-serif text-lg font-bold text-[#34483A] mb-1">
                  Drag and drop a facial image here
                </h3>
                <p className="text-xs text-[#777A70] max-w-sm mx-auto mb-5">
                  JPG, PNG, or WebP · maximum 10 MB
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-5 py-2.5 rounded-full bg-[#34483A] text-white text-xs font-semibold hover:bg-[#29372D] transition-colors shadow-xs"
                  >
                    Browse Local Files
                  </button>

                  <button
                    type="button"
                    onClick={startCamera}
                    className="px-5 py-2.5 rounded-full border border-[#DCC9AE] text-[#34483A] bg-white text-xs font-medium hover:bg-[#F2EEE5] transition-colors flex items-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#748A70]" />
                    <span>Use Webcam Capture</span>
                  </button>
                </div>

                {cameraError && (
                  <p className="text-[11px] text-amber-700 mt-4">{cameraError}</p>
                )}
              </div>
            )}

            {cameraError && !isCameraActive && selectedImage && (
              <p className="text-[11px] text-amber-700 mt-3">{cameraError}</p>
            )}

            {/* Inference progress */}
            {isAnalyzing && (
              <div className="mt-6 p-5 rounded-2xl bg-[#F2EEE5] border border-[#E6E0D5] space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between text-xs font-semibold text-[#34483A]">
                  <span className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-[#748A70] animate-spin" />
                    <span>Running face validation...</span>
                  </span>
                  <span>
                    {Math.round(((analysisStep + 1) / analysisSteps.length) * 100)}%
                  </span>
                </div>

                <div className="w-full bg-[#E9E2D6] h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-[#748A70] h-full transition-all duration-300"
                    style={{
                      width: `${((analysisStep + 1) / analysisSteps.length) * 100}%`
                    }}
                  />
                </div>

                <p className="text-[11px] text-[#777A70] italic">
                  {analysisSteps[analysisStep]}
                </p>
              </div>
            )}

            {/* Run model button */}
            {selectedImage && !isAnalyzing && (
              <div className="pt-6 border-t border-[#E6E0D5] mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-[11px] text-[#777A70]">
                  {modelIsReady
                    ? 'Ready to check the number of detected faces.'
                    : 'The trained model must be connected before validation.'}
                </span>

                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={!modelIsReady}
                  className="w-full sm:w-auto px-8 py-3 rounded-full bg-[#34483A] text-white font-semibold text-xs hover:bg-[#29372D] shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-4 h-4 text-[#DCC9AE]" />
                  <span>Run Trained YOLO Model</span>
                </button>
              </div>
            )}
          </div>

          {/* Actual model result preview */}
          {faceResult && (
            <div
              className={`rounded-3xl p-6 border space-y-4 ${
                faceResult.accepted
                  ? 'bg-emerald-50 border-emerald-200'
                  : 'bg-rose-50 border-rose-200'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-sm text-[#34483A]">
                  Single-Face Validation Result
                </h3>
                <span
                  className={`text-xs font-bold ${
                    faceResult.accepted ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {faceResult.accepted ? 'ACCEPTED' : 'REJECTED'}
                </span>
              </div>

              <div className="flex items-start gap-2 text-sm text-[#29372D]">
                {faceResult.accepted ? (
                  <CheckCircle className="w-5 h-5 shrink-0 text-emerald-700" />
                ) : (
                  <XCircle className="w-5 h-5 shrink-0 text-rose-700" />
                )}
                <p>{faceResult.message}</p>
              </div>

              <p className="text-xs text-[#777A70]">
                Faces detected: <strong>{faceResult.face_count}</strong>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#34483A] mb-2">
                    YOLO Annotated Image
                  </p>
                  <img
                    src={faceResult.annotated_image}
                    alt="Image annotated by the trained YOLO face detector"
                    className="w-full rounded-xl border border-[#E6E0D5] bg-white"
                  />
                </div>

                {faceResult.face_crop && (
                  <div>
                    <p className="text-xs font-semibold text-[#34483A] mb-2">
                      Accepted Face Crop
                    </p>
                    <img
                      src={faceResult.face_crop}
                      alt="Face crop returned by the model service"
                      className="w-full rounded-xl border border-[#E6E0D5] bg-white"
                    />
                  </div>
                )}
              </div>

              {faceResult.detections.length > 0 && (
                <div className="space-y-1">
                  {faceResult.detections.map((detection, index) => (
                    <p
                      key={`${index}-${detection.class_name}`}
                      className="text-[11px] text-[#526052]"
                    >
                      Detection {index + 1}: {detection.class_name} ·{' '}
                      {(detection.confidence * 100).toFixed(1)}% confidence
                    </p>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={openDetailedResult}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#34483A] text-white text-xs font-semibold hover:bg-[#29372D]"
              >
                View Detailed Validation Report
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Quality Guidelines and Notice */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs">
            <h3 className="font-serif text-base font-bold text-[#34483A] mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#748A70]" />
              Image Quality Checklist
            </h3>
            <p className="text-xs text-[#777A70] mb-4">
              For more reliable face detection:
            </p>

            <div className="space-y-3">
              {qualityChecklist.map((item, index) => (
                <div
                  key={item.title}
                  className="p-3 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] flex items-start gap-2.5"
                >
                  <div className="w-5 h-5 rounded-full bg-white text-[#748A70] flex items-center justify-center shrink-0 border border-[#E6E0D5] mt-0.5 text-[11px] font-bold">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[#34483A]">
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-[#777A70] mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-[#F2EEE5] border border-[#E6E0D5] text-xs text-[#777A70] space-y-2">
            <h4 className="font-bold text-[#34483A] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#748A70]" />
              Privacy and Model Scope
            </h4>
            <p className="leading-relaxed">
              The selected photograph is sent to your local FastAPI service for face validation. This endpoint processes the image in memory and does not save the original photograph. Your current YOLO model detects faces only; it does not diagnose or classify skin conditions.
            </p>
          </div>
        </div>
      </div>

      <DisclaimerNotice />
    </div>
  );
};
