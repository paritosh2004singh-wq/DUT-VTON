import enum
import datetime
from sqlalchemy import create_engine, Column, String, Float, Integer, Text, DateTime, JSON, text
from sqlalchemy.orm import declarative_base, sessionmaker, scoped_session
from config import DATABASE_URL

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = scoped_session(sessionmaker(autocommit=False, autoflush=False, bind=engine))

Base = declarative_base()

class JobStatus(enum.Enum):
    PENDING = "PENDING"
    GENERATING_MODEL = "GENERATING_MODEL"
    RUNNING_VTON = "RUNNING_VTON"
    VALIDATING_FIDELITY = "VALIDATING_FIDELITY"
    RETRYING = "RETRYING"
    COMPLETED = "COMPLETED"
    COMPLETED_WITH_WARNINGS = "COMPLETED_WITH_WARNINGS"
    FAILED = "FAILED"

class TryOnJob(Base):
    __tablename__ = "tryon_jobs"

    id = Column(String(64), primary_key=True, index=True)
    status = Column(String(32), default=JobStatus.PENDING.value, index=True)
    
    # Input Asset paths
    garment_image_path = Column(String(512), nullable=False)
    model_image_path = Column(String(512), nullable=True) # Custom uploaded or Nano-generated
    result_image_path = Column(String(512), nullable=True)
    
    # Configuration
    garment_category = Column(String(32), default="tops") # tops, bottoms, one-pieces, auto
    model_source = Column(String(32), default="preset") # "preset", "upload", "nano_banana"
    
    # Nano Banana generation parameters (if used)
    model_ethnicity = Column(String(64), nullable=True)
    model_gender = Column(String(32), nullable=True)
    model_pose = Column(String(64), nullable=True)
    model_prompt = Column(Text, nullable=True)
    
    # Quality & Fidelity Observability
    fidelity_score = Column(Float, nullable=True)
    fidelity_metrics = Column(JSON, nullable=True) # 8-dimension breakdown
    retry_count = Column(Integer, default=0)
    failure_reason = Column(Text, nullable=True)
    
    # Performance & Timing
    latency_seconds = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    def to_dict(self):
        status_val = self.status.value if hasattr(self.status, 'value') else str(self.status)
        return {
            "job_id": self.id,
            "status": status_val,
            "model_source": self.model_source,
            "garment_category": self.garment_category,
            "fidelity_score": self.fidelity_score,
            "fidelity_metrics": self.fidelity_metrics,
            "retry_count": self.retry_count,
            "failure_reason": self.failure_reason,
            "result_image_url": f"/api/v1/assets/outputs/{self.result_image_path}" if self.result_image_path else None,
            "model_image_url": f"/api/v1/assets/models/{self.model_image_path}" if self.model_image_path else None,
            "garment_image_url": f"/api/v1/assets/uploads/{self.garment_image_path}" if self.garment_image_path else None,
            "latency_seconds": self.latency_seconds,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }

def init_db():
    Base.metadata.create_all(bind=engine)
    try:
        with engine.connect() as conn:
            conn.execute(text("ALTER TABLE tryon_jobs ALTER COLUMN status TYPE VARCHAR(32);"))
            conn.execute(text("ALTER TABLE tryon_jobs ALTER COLUMN failure_reason TYPE TEXT;"))
            conn.commit()
    except Exception:
        pass
