
import {
  API_BASE_URL,
  getAccessToken
} from './api';

export interface ModelHealth {
  api_status: string;
  model_loaded: boolean;
  model_file: string;
  model_task: string | null;
  class_names: string[];
  error: string | null;
}

export interface FaceDetection {
  class_name: string;
  confidence: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface FaceValidationResult {
  accepted: boolean;
  face_count: number;
  message: string;
  detections: FaceDetection[];
  annotated_image: string;
  face_crop: string | null;
  image_width: number;
  image_height: number;
  model_file: string;
  model_task: string;
}

async function getErrorMessage(
  response: Response
): Promise<string> {
  try {
    const body = await response.json();
    const detail = body?.detail;

    if (typeof detail === 'string') {
      return detail;
    }

    if (detail?.message) {
      return detail.message;
    }

    return `Request failed (${response.status}).`;
  } catch {
    return `Request failed (${response.status}).`;
  }
}

export async function getModelHealth(): Promise<ModelHealth> {
  const response = await fetch(`${API_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<ModelHealth>;
}

export async function validateFaceImage(
  file: File
): Promise<FaceValidationResult> {

  const token = getAccessToken();

  if (!token) {
    throw new Error(
      'Please sign in before running face validation.'
    );
  }

  const formData = new FormData();

  formData.append('image', file, file.name);

  const response = await fetch(
    `${API_BASE_URL}/face/validate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<FaceValidationResult>;
}
