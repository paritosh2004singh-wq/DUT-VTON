# AI Virtual Try-On (VTON) Pipeline

An end-to-end Virtual Try-On (VTON) application built with React, Flask, Celery, and Docker. This platform utilizes the Google Gemini API (Nano Banana Pro) for base model generation and the FASHN API for high-fidelity garment draping, guarded by an automated 8-Dimension Quality Assurance (QA) fidelity matrix.

##  Architecture

The application is fully containerized and consists of 5 core services running via Docker Compose:

```mermaid
graph TD
    User([User]) -->|Uploads Garment & Configures| Frontend
    Frontend[React + Vite Frontend] -->|REST API Calls| Backend[Flask API]
    Backend -->|Queues Job| Redis[(Redis Broker)]
    Backend -->|Reads/Writes State| DB[(PostgreSQL)]
    
    Worker[Celery Worker] -->|Polls| Redis
    Worker -->|1. Generate Base Model| Gemini[Google Gemini API]
    Worker -->|2. Drape Garment| FASHN[FASHN API]
    Worker -->|3. Evaluate Fidelity| QA[Fidelity Validator]
    Worker -->|Updates Status| DB
    
    Frontend -->|Polls Status| Backend
```

##  The AI Pipeline

1. **Model Generation (Nano Banana Pro):**
   When a user submits a garment, the system first calls the `gemini-3-pro-image` model to generate a clean, flat-lit, waist-up studio catalog model wearing a basic white t-shirt. This ensures the target body matches the user's demographic requirements (age, ethnicity, gender, body type).
   *(Note: Users can also upload a custom base model image to bypass this step).*

2. **Virtual Try-On Inference (FASHN):**
   The user's uploaded garment and the AI-generated base model are sent to the FASHN API, which maps the body and accurately drapes the new garment over the model.

3. **8-Dimension Fidelity QA Gate:**
   The generated VTON image is analyzed by an internal validation script that scores the output across 8 dimensions (Color Preservation, Pattern Accuracy, Structural Integrity, etc.).
   - If `score >= 0.75`: The job is marked `COMPLETED`.
   - If `score < 0.75`: The job triggers a retry. If all retries fail, it completes as `COMPLETED_WITH_WARNINGS` and flags the specific failure (e.g., `COLOR_SHIFT_DETECTED`) to the user.

##  Getting Started

### Prerequisites
- Docker & Docker Compose
- API Keys for Google GenAI and FASHN AI

### 1. Environment Setup
You need to configure the environment variables for both the backend and frontend.

**Backend Configuration:**
```bash
cp backend/.env.example backend/.env
```
Edit `backend/.env` and insert your API keys:
- `FASHN_API_KEY`: Your FASHN API key.
- `GOOGLE_API_KEY`: Your Google Gemini API key (Ensure the key has quota for `gemini-3-pro-image`).

**Frontend Configuration:**
```bash
cp frontend/.env.example frontend/.env
```
Ensure `VITE_BACKEND_URL` is set to `http://api:5000` for Docker.

### 2. Run the Application
Start the entire stack using Docker Compose:

```bash
docker-compose up --build -d
```

This will spin up:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000
- **Postgres Database** (Port 5432)
- **Redis Broker** (Port 6379)
- **Celery Worker** (Background process)

### 3. Usage
1. Open your browser to `http://localhost:5173`.
2. Upload a flat-lay or ghost-mannequin image of a garment.
3. Select the demographic settings for the AI model (Ethnicity, Gender, Body Type).
4. Click **Generate**.
5. Watch the real-time progress as the system generates the model, runs the try-on inference, and validates the output.

##  Tech Stack
- **Frontend:** React, Vite, TailwindCSS
- **Backend:** Python, Flask, SQLAlchemy
- **Asynchronous Tasks:** Celery, Redis
- **Database:** PostgreSQL (Production) / SQLite (Local dev fallback)
- **AI Services:** FASHN API, Google GenAI SDK
