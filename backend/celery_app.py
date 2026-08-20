from celery import Celery
from config import CELERY_BROKER_URL, CELERY_RESULT_BACKEND

celery_app = Celery(
    "vton_tasks",
    broker=CELERY_BROKER_URL,
    backend=CELERY_RESULT_BACKEND
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    worker_prefetch_multiplier=1
)

@celery_app.task(name="celery_app.process_tryon_task")
def process_tryon_task(job_id: str):
    """
    Background worker task that triggers the end-to-end orchestration pipeline.
    """
    from services.orchestrator import TryOnPipelineOrchestrator
    orchestrator = TryOnPipelineOrchestrator()
    return orchestrator.process_job(job_id)
