import React, { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Info,
  TrendingUp,
  XCircle
} from 'lucide-react';
import { analysisService } from '../services/api';
import type { AnalysisRecord, FacialZone } from '../types';
import type { FaceValidationResult } from '../services/modelApi';
import { DisclaimerNotice } from '../components/common/DisclaimerNotice';

interface ValidationNavigationState {
  faceValidation?: FaceValidationResult;
  sourceImage?: string | null;
  validatedAt?: string;
}

export const AnalysisResultsPage: React.FC = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const navigationState = location.state as ValidationNavigationState | null;
  const faceValidation = navigationState?.faceValidation ?? null;
  const sourceImage = navigationState?.sourceImage ?? null;
  const validatedAt = navigationState?.validatedAt;

  const [record, setRecord] = useState<AnalysisRecord | null>(null);
  const [selectedZone, setSelectedZone] = useState<FacialZone>('Forehead');

  // Load the existing browser-based report only when this page was not
  // opened with a real face-validation result from the YOLO model.
  useEffect(() => {
    if (faceValidation) {
      setRecord(null);
      return;
    }

    const id = searchParams.get('id');
    const allRecords = analysisService.getAllRecords();

    if (id) {
      const matchingRecord = allRecords.find((item) => item.id === id);
      if (matchingRecord) {
        setRecord(matchingRecord);
        return;
      }
    }

    setRecord(allRecords.length > 0 ? allRecords[0] : null);
  }, [faceValidation, searchParams]);

  // REAL MODEL RESULT VIEW
  // This branch is used when SkinAnalysisPage passes the model response
  // through React Router navigation state.
  if (faceValidation) {
    const formattedDate = validatedAt
      ? new Date(validatedAt).toLocaleString()
      : 'Current session';

    return (
      <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#E6E0D5]">
          <div className="flex items-center gap-2">
            <Link
              to="/analysis"
              className="p-2 rounded-xl text-[#777A70] hover:text-[#34483A] hover:bg-[#F2EEE5] transition-colors"
              aria-label="Back to face analysis"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold text-[#748A70] uppercase tracking-wider">
                  Trained Model Output
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                    faceValidation.accepted
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}
                >
                  {faceValidation.accepted ? 'Face Accepted' : 'Image Rejected'}
                </span>
              </div>
              <h1 className="font-serif text-2xl font-bold text-[#34483A]">
                Single-Face Validation Report
              </h1>
            </div>
          </div>

          <Link
            to="/analysis"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#34483A] text-white text-xs font-semibold hover:bg-[#29372D]"
          >
            Validate Another Image
          </Link>
        </div>

        <div
          className={`rounded-3xl p-6 sm:p-8 border ${
            faceValidation.accepted
              ? 'bg-emerald-50 border-emerald-200'
              : 'bg-rose-50 border-rose-200'
          }`}
        >
          <div className="flex items-start gap-3">
            {faceValidation.accepted ? (
              <CheckCircle2 className="w-7 h-7 shrink-0 text-emerald-700" />
            ) : (
              <XCircle className="w-7 h-7 shrink-0 text-rose-700" />
            )}
            <div className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-[#34483A]">
                {faceValidation.accepted ? 'Image Accepted' : 'Image Rejected'}
              </h2>
              <p className="text-sm text-[#34483A]">
                {faceValidation.message}
              </p>
              <p className="text-xs text-[#777A70]">
                Detected faces: <strong>{faceValidation.face_count}</strong>
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-[#E6E0D5] p-5">
            <p className="text-[10px] text-[#777A70] uppercase tracking-wider">
              Face Count
            </p>
            <p className="font-serif text-3xl font-bold text-[#34483A] mt-1">
              {faceValidation.face_count}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E6E0D5] p-5">
            <p className="text-[10px] text-[#777A70] uppercase tracking-wider">
              Validation Status
            </p>
            <p
              className={`text-lg font-bold mt-2 ${
                faceValidation.accepted ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {faceValidation.accepted ? 'Accepted' : 'Rejected'}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#E6E0D5] p-5">
            <p className="text-[10px] text-[#777A70] uppercase tracking-wider">
              Model File
            </p>
            <p className="text-lg font-bold text-[#34483A] mt-2">
              {faceValidation.model_file}
            </p>
            <p className="text-[11px] text-[#777A70] mt-1">
              Task: {faceValidation.model_task}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <h2 className="font-serif text-xl font-bold text-[#34483A]">
              Model Detection Images
            </h2>
            <p className="text-[11px] text-[#777A70] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {formattedDate}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {sourceImage && (
              <div>
                <h3 className="text-xs font-semibold text-[#34483A] mb-2">
                  Original Uploaded Image
                </h3>
                <img
                  src={sourceImage}
                  alt="Original uploaded photograph"
                  className="w-full rounded-2xl border border-[#E6E0D5] bg-[#F7F4EC] object-contain max-h-[440px]"
                />
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold text-[#34483A] mb-2">
                YOLO Annotated Image
              </h3>
              <img
                src={faceValidation.annotated_image}
                alt="Image annotated by the trained YOLO model"
                className="w-full rounded-2xl border border-[#E6E0D5] bg-[#F7F4EC] object-contain max-h-[440px]"
              />
            </div>

            {faceValidation.face_crop && (
              <div>
                <h3 className="text-xs font-semibold text-[#34483A] mb-2">
                  Accepted Single-Face Crop
                </h3>
                <img
                  src={faceValidation.face_crop}
                  alt="Cropped image of the single detected face"
                  className="w-full max-w-sm rounded-2xl border border-[#E6E0D5] bg-[#F7F4EC] object-contain"
                />
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-4">
          <h2 className="font-serif text-xl font-bold text-[#34483A]">
            Detected Face Details
          </h2>

          {faceValidation.detections.length > 0 ? (
            <div className="space-y-3">
              {faceValidation.detections.map((detection, index) => (
                <div
                  key={`${index}-${detection.class_name}`}
                  className="p-4 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5]"
                >
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <p className="text-sm font-semibold text-[#34483A]">
                      Detection {index + 1}: {detection.class_name}
                    </p>
                    <span className="text-xs font-bold text-[#748A70]">
                      {(detection.confidence * 100).toFixed(1)}% confidence
                    </span>
                  </div>
                  <p className="text-[11px] text-[#777A70] mt-2">
                    Bounding box: ({detection.x1.toFixed(1)}, {detection.y1.toFixed(1)}) to ({detection.x2.toFixed(1)}, {detection.y2.toFixed(1)})
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#777A70]">
              The model did not return any face detections for this image.
            </p>
          )}
        </div>

        <div className="p-5 rounded-3xl bg-[#F2EEE5] border border-[#E6E0D5] text-xs text-[#777A70] space-y-2">
          <h3 className="font-bold text-[#34483A] flex items-center gap-1.5">
            <Info className="w-4 h-4 text-[#748A70]" />
            Model Scope
          </h3>
          <p className="leading-relaxed">
            This report contains the actual output of the trained YOLO face-detection model. The single-face rule accepts an image only when exactly one face is detected. This model detects faces; it does not classify acne, blackheads, redness, pores, skin type, or other skin conditions.
          </p>
        </div>

        <DisclaimerNotice />
      </div>
    );
  }

  // DEMONSTRATION REPORT VIEW
  // Existing AnalysisRecord data is generated by the browser-based demo service,
  // not by the trained YOLO face detector. Keep that limitation visible.
  if (!record) {
    return (
      <div className="max-w-5xl mx-auto py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#34483A]">
          No Analysis Record Found
        </h2>
        <p className="text-xs text-[#777A70]">
          Run face validation from the Skin Analysis page to view an actual trained-model result.
        </p>
        <Link
          to="/analysis"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#34483A] text-white text-xs font-semibold"
        >
          <span>Go to Skin Analysis</span>
        </Link>
      </div>
    );
  }

  const currentZoneData =
    record.zoneInsights.find((zone) => zone.zone === selectedZone) ||
    record.zoneInsights[0];

  const zones: FacialZone[] = [
    'Forehead',
    'Nose',
    'Left Cheek',
    'Right Cheek',
    'Chin'
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Top Navigation and Demo Status */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#E6E0D5]">
        <div className="flex items-center gap-2">
          <Link
            to="/dashboard"
            className="p-2 rounded-xl text-[#777A70] hover:text-[#34483A] hover:bg-[#F2EEE5] transition-colors"
            aria-label="Back to dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-bold text-[#748A70] uppercase tracking-wider">
                Skin Analysis Example
              </span>
              <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full font-semibold">
                Demonstration Data
              </span>
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#34483A]">
              Example Facial Zone Report
            </h1>
          </div>
        </div>

        <Link
          to="/progress"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#34483A] text-white text-xs font-semibold hover:bg-[#29372D] transition-colors"
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Compare Progress</span>
        </Link>
      </div>

      {/* Clear notice about the origin of this report */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 leading-relaxed">
        <strong>Demonstration data:</strong> This existing report is generated by the frontend's sample analysis service and stored in browser storage. It is not a prediction from your trained YOLO model. Your trained model currently performs face detection and single-face validation only.
      </div>

      {/* Overview Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-4 relative">
            <div className="aspect-4/3 rounded-2xl overflow-hidden border border-[#E6E0D5] bg-[#F7F4EC]">
              <img
                src={record.imageUrl}
                alt="Image stored with the demonstration report"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-2 text-center text-[11px] text-[#777A70] flex items-center justify-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Example Session Date: {record.date}</span>
            </div>
          </div>

          <div className="md:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="px-3 py-1 rounded-full bg-[#A8B99F]/20 text-[#34483A] border border-[#A8B99F]/40 text-xs font-bold">
                Example Skin Type: {record.skinTypeDetected}
              </div>
              <div className="text-xs text-[#777A70]">
                {record.detectedConcerns.length} sample concern(s)
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#29372D] leading-relaxed bg-[#F7F4EC] p-4 rounded-2xl border border-[#E6E0D5]">
              {record.overallSummary}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-[#F2EEE5]/60 border border-[#E6E0D5]">
                <span className="text-[10px] text-[#777A70] block uppercase tracking-wider">Example T-Zone Status</span>
                <span className="text-xs font-bold text-[#34483A]">Elevated Shine</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F2EEE5]/60 border border-[#E6E0D5]">
                <span className="text-[10px] text-[#777A70] block uppercase tracking-wider">Example Cheek Note</span>
                <span className="text-xs font-bold text-[#34483A]">Balanced Hydration</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F2EEE5]/60 border border-[#E6E0D5]">
                <span className="text-[10px] text-[#777A70] block uppercase tracking-wider">Example Sensitivity Note</span>
                <span className="text-xs font-bold text-[#748A70]">Mild Cheek Redness</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Facial Zone Demonstration Explorer */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-6">
        <div>
          <span className="text-xs font-bold text-[#748A70] uppercase tracking-wider">
            Sample Segmentation Content
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#34483A] mt-1">
            Example Facial Zone Breakdown
          </h2>
          <p className="text-xs text-[#777A70] mt-1">
            These are sample values for demonstrating the report layout.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 pb-2 border-b border-[#E6E0D5]">
          {zones.map((zone) => {
            const isSelected = selectedZone === zone;
            return (
              <button
                key={zone}
                type="button"
                onClick={() => setSelectedZone(zone)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-[#34483A] text-white shadow-xs'
                    : 'bg-[#F7F4EC] text-[#29372D] border border-[#E6E0D5] hover:border-[#DCC9AE]'
                }`}
              >
                {zone}
              </button>
            );
          })}
        </div>

        {currentZoneData && (
          <div className="p-5 rounded-2xl bg-[#F7F4EC]/70 border border-[#E6E0D5] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-serif text-lg font-bold text-[#34483A]">
                  {currentZoneData.zone}
                </h3>
                <span className="text-[11px] font-medium text-[#748A70] bg-white px-2.5 py-0.5 rounded-full border border-[#E6E0D5]">
                  {currentZoneData.visibleAttribute}
                </span>
              </div>
              <p className="text-xs text-[#777A70] leading-relaxed">
                {currentZoneData.observation}
              </p>
            </div>

            <div className="md:col-span-5 grid grid-cols-3 gap-2.5 text-center text-xs">
              <div className="p-3 rounded-xl bg-white border border-[#E6E0D5]">
                <span className="text-[10px] text-[#777A70] block">Oiliness</span>
                <span className="font-bold text-[#34483A] text-xs">
                  {currentZoneData.oilinessLevel}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-[#E6E0D5]">
                <span className="text-[10px] text-[#777A70] block">Pores</span>
                <span className="font-bold text-[#34483A] text-xs">
                  {currentZoneData.poreAppearance}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-[#E6E0D5]">
                <span className="text-[10px] text-[#777A70] block">Redness</span>
                <span className="font-bold text-[#34483A] text-xs">
                  {currentZoneData.rednessLevel}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Sample Concerns and Guidance */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-5">
        <div>
          <span className="text-xs font-bold text-[#748A70] uppercase tracking-wider">
            Example Care Guidance
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#34483A] mt-1">
            Sample Concerns and Guidance
          </h2>
          <p className="text-xs text-[#777A70] mt-1">
            These examples are not generated by the trained face detector and are not a diagnosis.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {record.detectedConcerns.map((concern) => (
            <div
              key={concern.id}
              className="p-5 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h4 className="font-bold text-sm text-[#34483A]">
                    {concern.name}
                  </h4>
                  <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-white text-[#748A70] border border-[#E6E0D5]">
                    {concern.facialZone} · {concern.severity}
                  </span>
                </div>
                <p className="text-xs text-[#777A70] leading-relaxed mb-3">
                  {concern.explanation}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white border border-[#E6E0D5] text-xs">
                <span className="font-semibold text-[#34483A] block mb-1">
                  General example tip:
                </span>
                <p className="text-[11px] text-[#777A70] leading-relaxed">
                  {concern.generalSkincareTip}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-[#F2EEE5] border border-[#E6E0D5] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-sm text-[#34483A]">
            Ready to validate a photograph?
          </h4>
          <p className="text-xs text-[#777A70] mt-0.5">
            Run the trained YOLO model from the Skin Analysis page.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Link
            to="/analysis"
            className="flex-1 sm:flex-none px-6 py-2.5 rounded-full bg-[#34483A] text-white text-xs font-semibold hover:bg-[#29372D] text-center"
          >
            Validate an Image
          </Link>
          <Link
            to="/dashboard"
            className="flex-1 sm:flex-none px-5 py-2.5 rounded-full border border-[#DCC9AE] text-xs font-semibold text-[#34483A] bg-white hover:bg-[#F7F4EC] text-center"
          >
            Dashboard
          </Link>
        </div>
      </div>

      <DisclaimerNotice />
    </div>
  );
};
