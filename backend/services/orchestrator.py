import time
import logging
from pathlib import Path
from config import MAX_RETRY_ATTEMPTS, MODELS_DIR, UPLOADS_DIR, OUTPUTS_DIR
from database import SessionLocal, TryOnJob, JobStatus
from services.nano_banana import NanoBananaModelService
from services.fashn_client import FashnAPIClient
from services.fidelity_validator import GarmentFidelityValidator

logger = logging.getLogger(__name__)

class TryOnPipelineOrchestrator:
    """
    Implements the Constrain -> Generate -> Verify -> Recover Pipeline (Section 8 of Technical Proposal).
    """

    def __init__(self):
        self.nano_service = NanoBananaModelService()
        self.fashn_client = FashnAPIClient()
        self.validator = GarmentFidelityValidator()

    def process_job(self, job_id: str) -> dict:
        """
        Executes end-to-end pipeline for the given job ID.
        """
        session = SessionLocal()
        job = session.query(TryOnJob).filter(TryOnJob.id == job_id).first()
        if not job:
            session.close()
            raise ValueError(f"Job {job_id} not found.")

        start_time = time.time()
        logger.info(f"Processing Try-On Job: {job_id}")

        try:
            garment_path = UPLOADS_DIR / job.garment_image_path
            model_path = None

            # --- STAGE 1: Base Model Resolution ---
            if job.model_source == "nano_banana":
                job.status = JobStatus.GENERATING_MODEL.value
                session.commit()
                
                logger.info(f"Generating demographic model ({job.model_ethnicity} {job.model_gender})...")
                generated_model = self.nano_service.generate_base_model(
                    ethnicity=job.model_ethnicity or "South Asian",
                    gender=job.model_gender or "female",
                    pose=job.model_pose or "standing full body front view",
                    custom_prompt=job.model_prompt
                )
                job.model_image_path = generated_model.name
                session.commit()
                model_path = generated_model
            else:
                model_path = MODELS_DIR / job.model_image_path if (MODELS_DIR / job.model_image_path).exists() else UPLOADS_DIR / job.model_image_path

            # --- STAGE 2 & 3: Generation & Verification Loop ---
            max_retries = MAX_RETRY_ATTEMPTS
            current_attempt = 0
            generation_mode = "quality"
            result_path = None
            validation_result = None

            while current_attempt <= max_retries:
                job.status = JobStatus.RUNNING_VTON.value if current_attempt == 0 else JobStatus.RETRYING.value
                job.retry_count = current_attempt
                session.commit()

                logger.info(f"Running VTON inference (Attempt {current_attempt + 1}/{max_retries + 1}, mode: {generation_mode})...")
                
                result_path = self.fashn_client.run_tryon(
                    garment_image_path=garment_path,
                    model_image_path=model_path,
                    category=job.garment_category or "tops",
                    mode=generation_mode
                )

                job.result_image_path = result_path.name
                job.status = JobStatus.VALIDATING_FIDELITY.value
                session.commit()

                logger.info("Executing 8-Dimension Fidelity Validation Matrix...")
                validation_result = self.validator.evaluate(
                    source_garment_path=garment_path,
                    generated_image_path=result_path,
                    category=job.garment_category or "tops"
                )

                job.fidelity_score = validation_result.get("composite_score", 0.0)
                job.fidelity_metrics = validation_result.get("metrics", {})
                session.commit()

                if validation_result.get("passed"):
                    logger.info(f"Job {job_id} PASSED fidelity validation with score: {job.fidelity_score}")
                    break
                else:
                    logger.warning(f"Job {job_id} failed fidelity check ({validation_result.get('failure_reason')}). Score: {job.fidelity_score}")
                    current_attempt += 1
                    generation_mode = "quality"

            elapsed = round(time.time() - start_time, 2)
            job.latency_seconds = elapsed

            if validation_result and validation_result.get("passed"):
                job.status = JobStatus.COMPLETED.value
                job.failure_reason = None
            else:
                job.status = JobStatus.COMPLETED_WITH_WARNINGS.value
                job.failure_reason = validation_result.get("failure_reason", "FIDELITY_VALIDATION_WARNING: Inconsistencies detected.")

            session.commit()
            status_display = job.status.value if hasattr(job.status, 'value') else str(job.status)
            logger.info(f"Job {job_id} completed in {elapsed}s with status: {status_display}")
            return job.to_dict()

        except Exception as e:
            logger.error(f"Fatal error processing job {job_id}: {str(e)}", exc_info=True)
            session.rollback()
            try:
                job = session.query(TryOnJob).filter(TryOnJob.id == job_id).first()
                if job:
                    job.status = JobStatus.FAILED.value
                    job.failure_reason = str(e)
                    job.latency_seconds = round(time.time() - start_time, 2)
                    session.commit()
                    return job.to_dict()
            except Exception as inner_e:
                logger.error(f"Failed to record job failure in db: {inner_e}")
            return {"job_id": job_id, "status": "FAILED", "failure_reason": str(e)}
        finally:
            session.close()
