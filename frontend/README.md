# SmartSkinAI

SmartSkinAI is an AI-powered skin analysis application that integrates a trained YOLO model with a React and TypeScript frontend and a Python backend. The application includes face validation to ensure that the uploaded image contains a valid face before proceeding with analysis.

## Local Development Setup

Follow these steps to set up and run SmartSkinAI locally.

First, clone the repository:

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Navigate to the project directory:

```bash
cd SmartSkinAI
```

The project contains two main parts:

- **Backend:** Handles API requests, database operations, face validation, and AI model integration.
- **Frontend:** Provides the user interface using React, TypeScript, and Vite.

## Prerequisites

Make sure the following tools are installed on your system:

- Python 3.10 or compatible project-supported version
- Node.js and npm
- PostgreSQL
- Git
- Visual Studio Code (recommended)

Verify the installations:

```bash
python --version
node --version
npm --version
git --version
```

## PostgreSQL Configuration

SmartSkinAI uses PostgreSQL as its database.

1. Install and open PostgreSQL.
2. Open pgAdmin.
3. Create a database named `smartskinai`.
4. Navigate to the backend directory.
5. Create a `.env` file in the backend folder.

Add the following configuration to your `.env` file:

```env
SMARTSKIN_SECRET_KEY=your_secret_key
SMARTSKIN_DATABASE_URL=postgresql+pg8000://postgres:your_password@localhost:5432/smartskinai

SMARTSKIN_ADMIN_EMAIL=your_admin_email
SMARTSKIN_ADMIN_PASSWORD=your_admin_password
```

Replace the placeholder values with your own credentials.

**Important:** Never upload your actual `.env` file, database passwords, secret keys, or other sensitive credentials to GitHub. Make sure `.env` is included in `.gitignore`.

## Trained YOLO Model

SmartSkinAI integrates a trained YOLO model for AI-based image analysis.

Before running the backend:

1. Make sure the trained YOLO model is available.
2. Place the model file in the appropriate model directory.
3. Verify that the model path configured in the backend matches the actual location of the model file.

Example model location:

```text
backend/
└── models/
    └── best.pt
```

If your trained model has a different filename or location, update the model path in the backend configuration accordingly.

**Note:** If the model file is not included in the GitHub repository, provide instructions for downloading it separately.

## Installing Backend Dependencies

Open a terminal in VS Code and navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate the virtual environment in Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Install the backend dependencies:

```bash
python -m pip install -r requirements.txt
```

Make sure the PostgreSQL driver `pg8000` is included in the backend dependencies.

## Installing Frontend Dependencies

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install the required frontend packages:

```bash
npm install
```

## Starting SmartSkinAI

To run SmartSkinAI, start both the backend and frontend servers.

### 1. Start the Backend

Open a terminal:

```bash
cd backend
```

Activate the virtual environment:

```powershell
.venv\Scripts\Activate.ps1
```

Start the backend server:

```bash
python server.py
```

Make sure the backend starts successfully and connects to the PostgreSQL database.

### 2. Start the Frontend

Open another terminal:

```bash
cd frontend
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

The SmartSkinAI application should now be accessible in your browser.

## Face Validation API

SmartSkinAI includes a Face Validation API that checks whether an uploaded image contains a valid face before allowing further processing.

The API is responsible for:

- Receiving an uploaded image.
- Processing the image using the backend validation logic.
- Checking whether a valid face is detected.
- Returning the validation result to the frontend.
- Preventing further processing when the image does not meet the validation requirements.

The frontend uses the API response to determine whether the user can proceed with the next step.

**API Endpoint:** Update this section with the actual face validation endpoint implemented in the backend.

## Testing Single-Face Validation

The Face Validation API should be tested using images containing different numbers of faces.

Test the following scenarios:

| Test Case | Input Image | Expected Result |
|---|---|---|
| Single Face | Image containing one face | Validation successful |
| No Face | Image containing no face | Validation failed |
| Multiple Faces | Image containing more than one face | Validation failed |
| Invalid Image | Unsupported or corrupted image | Appropriate error response |

### Testing Steps

1. Start the backend server.
2. Open the SmartSkinAI frontend.
3. Navigate to the image upload section.
4. Upload an image containing exactly one face.
5. Verify that the validation succeeds.
6. Upload an image containing no face.
7. Verify that the validation fails.
8. Repeat the test using an image containing multiple faces.

The application should allow further processing only when the uploaded image meets the single-face validation requirement.