import os
from pathlib import Path
from dotenv import load_dotenv

# Strictly load environment variables from backend/.env
BACKEND_DIR = Path(__file__).resolve().parent
ENV_FILE = BACKEND_DIR / ".env"

if ENV_FILE.exists():
    load_dotenv(dotenv_path=ENV_FILE, override=True)
else:
    load_dotenv(override=True)

STORAGE_DIR = Path(os.getenv("STORAGE_DIR", BACKEND_DIR / "storage"))

UPLOADS_DIR = STORAGE_DIR / "uploads"
MODELS_DIR = STORAGE_DIR / "models"
OUTPUTS_DIR = STORAGE_DIR / "outputs"

# Ensure all storage directories exist
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
MODELS_DIR.mkdir(parents=True, exist_ok=True)
OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)

# API Keys strictly loaded from backend/.env
FASHN_API_KEY = os.getenv("FASHN_API_KEY", "").strip()
GEMINI_API_KEY = (os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY", "")).strip()

# Database & Celery Broker
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{STORAGE_DIR / 'vton_app.db'}")
CELERY_BROKER_URL = os.getenv("CELERY_BROKER_URL", "redis://localhost:6379/0")
CELERY_RESULT_BACKEND = os.getenv("CELERY_RESULT_BACKEND", "redis://localhost:6379/0")

# Quality & Fidelity Gates
FIDELITY_PASS_THRESHOLD = float(os.getenv("FIDELITY_PASS_THRESHOLD", "0.75"))
MAX_RETRY_ATTEMPTS = int(os.getenv("MAX_RETRY_ATTEMPTS", "2"))

# Supported image formats
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}

def is_allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
