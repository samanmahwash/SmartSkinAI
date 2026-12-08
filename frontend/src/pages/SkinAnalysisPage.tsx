import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Camera, 
  Upload, 
  AlertCircle, 
  X, 
  RefreshCw, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { analysisService } from '../services/api';
import { DisclaimerNotice } from '../components/common/DisclaimerNotice';

export const SkinAnalysisPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [fileDetails, setFileDetails] = useState<{ name: string; size: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Camera state
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Analysis simulation state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);

  const analysisSteps = [
    'Checking image...',
    'Detecting face zones...',
    'Checking shine...',
    'Checking redness and texture...',
    'Preparing results...'
  ];

  // Quality check statuses
  const qualityChecklist = [
    { title: 'Even Lighting', desc: 'No harsh shadows' },
    { title: 'Centered Framing', desc: 'Face fully in frame' },
    { title: 'Natural Skin Appearance', desc: 'No makeup or filters' },
    { title: 'Sharp Focus', desc: 'Not blurry' }
  ];

  const handleFileChange = (file: File) => {
    setErrorMessage(null);

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setErrorMessage('Use a JPG, PNG, or WebP image.');
      return;
    }

    // Validate size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setErrorMessage('Image too large (max 10MB).');
      return;
    }

    // Read and preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
      setFileDetails({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`
      });
      // Close camera if open
      stopCamera();
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  // Start live webcam capture
  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } 
      });
      setIsCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.warn('Camera access unavailable:', err);
      setCameraError('Camera unavailable. Upload a file instead.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setSelectedImage(dataUrl);
      setFileDetails({ name: 'webcam-capture.jpg', size: 'Live Capture' });
      stopCamera();
    }
  };

  // Run simulated analysis
  const handleAnalyze = async () => {
    if (!selectedImage || !currentUser) return;

    setIsAnalyzing(true);
    setAnalysisStep(0);

    // Step-by-step progress timer
    const interval = setInterval(() => {
      setAnalysisStep((prev) => {
        if (prev < analysisSteps.length - 1) return prev + 1;
        return prev;
      });
    }, 400);

    try {
      const record = await analysisService.simulateAnalysis(selectedImage, currentUser);
      clearInterval(interval);
      setIsAnalyzing(false);
      navigate(`/analysis/results?id=${record.id}`);
    } catch (err) {
      clearInterval(interval);
      setIsAnalyzing(false);
      setErrorMessage('Failed to process image analysis. Please try again.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="pb-4 border-b border-[#E6E0D5]">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A8B99F]/20 text-[#34483A] text-xs font-semibold mb-2 border border-[#A8B99F]/40">
          <Camera className="w-3.5 h-3.5 text-[#748A70]" />
          <span>Facial Zone Skin Analyzer</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A]">
          Capture or Upload Your Facial Photograph
        </h1>
        <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
          Upload a clear face photo.
        </p>
      </div>

      {/* Error alert */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
          <button onClick={() => setErrorMessage(null)}>
            <X className="w-4 h-4 text-rose-600" />
          </button>
        </div>
      )}

      {/* Main Upload / Camera Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Upload Container (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs">
            
            {/* If Webcam Active */}
            {isCameraActive ? (
              <div className="space-y-4 text-center">
                <div className="relative rounded-2xl overflow-hidden bg-black aspect-4/3 max-w-md mx-auto">
                  <video 
                    ref={videoRef} 
                    autoPlay 
                    playsInline 
                    className="w-full h-full object-cover" 
                  />
                  {/* Facial framing oval guideline */}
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
              /* If Image is Selected / Preview State */
              <div className="space-y-4">
                <div className="relative rounded-2xl overflow-hidden border border-[#E6E0D5] aspect-4/3 max-h-80 mx-auto bg-[#F7F4EC]">
                  <img
                    src={selectedImage}
                    alt="Facial Preview"
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute bottom-2 left-2 right-2 p-2 rounded-xl bg-white/90 backdrop-blur-xs border border-[#E6E0D5] text-[11px] text-[#29372D] flex items-center justify-between">
                    <span className="truncate max-w-[200px]">{fileDetails?.name}</span>
                    <span className="text-[#777A70]">{fileDetails?.size}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedImage(null);
                      setFileDetails(null);
                    }}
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
              /* Drag & Drop Area */
              <div
                onDragOver={(e) => {
                  e.preventDefault();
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
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileChange(e.target.files[0]);
                    }
                  }}
                />

                <div className="w-14 h-14 rounded-full bg-[#A8B99F]/20 text-[#34483A] flex items-center justify-center mx-auto mb-4">
                  <Upload className="w-6 h-6 text-[#748A70]" />
                </div>

                <h3 className="font-serif text-lg font-bold text-[#34483A] mb-1">
                  Drag and drop facial image here
                </h3>
                <p className="text-xs text-[#777A70] max-w-sm mx-auto mb-5">
                  JPG, PNG, WebP · max 10MB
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

            {/* Simulated Analysis State Progress Indicator */}
            {isAnalyzing && (
              <div className="mt-6 p-5 rounded-2xl bg-[#F2EEE5] border border-[#E6E0D5] space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between text-xs font-semibold text-[#34483A]">
                  <span className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-[#748A70] animate-spin" />
                    <span>Analyzing...</span>
                  </span>
                  <span>{Math.round(((analysisStep + 1) / analysisSteps.length) * 100)}%</span>
                </div>
                <div className="w-full bg-[#E9E2D6] h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-[#748A70] h-full transition-all duration-300"
                    style={{ width: `${((analysisStep + 1) / analysisSteps.length) * 100}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#777A70] italic">
                  {analysisSteps[analysisStep]}
                </p>
              </div>
            )}

            {/* Analyze Action Button */}
            {selectedImage && !isAnalyzing && (
              <div className="pt-6 border-t border-[#E6E0D5] mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-[11px] text-[#777A70]">
                  Ready to inspect zones &amp; compile profile insights
                </span>
                <button
                  type="button"
                  onClick={handleAnalyze}
                  className="w-full sm:w-auto px-8 py-3 rounded-full bg-[#34483A] text-white font-semibold text-xs hover:bg-[#29372D] shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-[#DCC9AE]" />
                  <span>Analyze Skin</span>
                </button>
              </div>
            )}

          </div>
        </div>

        {/* Quality Guidelines & Academic Notice (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs">
            <h3 className="font-serif text-base font-bold text-[#34483A] mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#748A70]" />
              Image Quality Checklist
            </h3>
            <p className="text-xs text-[#777A70] mb-4">
              Photo tips:
            </p>

            <div className="space-y-3">
              {qualityChecklist.map((item, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-white text-[#748A70] flex items-center justify-center shrink-0 border border-[#E6E0D5] mt-0.5 text-[11px] font-bold">
                    {idx + 1}
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[#34483A]">{item.title}</h4>
                    <p className="text-[11px] text-[#777A70] mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-3xl bg-[#F2EEE5] border border-[#E6E0D5] text-xs text-[#777A70] space-y-2">
            <h4 className="font-bold text-[#34483A] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#748A70]" />
              Privacy
            </h4>
            <p className="leading-relaxed">
              Photos stay in your browser. Not a diagnosis.
            </p>
          </div>
        </div>

      </div>

      <DisclaimerNotice />
    </div>
  );
};
