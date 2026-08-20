import os
import uuid
from flask import Flask, request, jsonify, send_from_directory, render_template
from flask_cors import CORS
from flasgger import Swagger
from werkzeug.utils import secure_filename

from config import UPLOADS_DIR, MODELS_DIR, OUTPUTS_DIR, is_allowed_file
from database import init_db, SessionLocal, TryOnJob, JobStatus
from celery_app import process_tryon_task

app = Flask(__name__)
CORS(app)

# Configure Swagger UI documentation
app.config['SWAGGER'] = {
    'title': 'AI Fashion Studio - VTON & Garment Fidelity API',
    'uiversion': 3,
    'description': 'Enterprise Virtual Try-On API with Demographic Model Generation & 8-Dimension Quality Gate.'
}
swagger = Swagger(app)

# Initialize database tables on startup
init_db()

@app.route('/', methods=['GET'])
def index():
    """Render Neon-Green Cyberpunk Fashion Studio UI"""
    return render_template('index.html')

@app.route('/api/v1/health', methods=['GET'])
def health_check():
    """
    Service Health & Readiness Check
    ---
    responses:
      200:
        description: API is operational
    """
    return jsonify({
        "status": "healthy",
        "service": "AI Fashion Studio API",
        "version": "1.0.0"
    }), 200


@app.route('/api/v1/try-on', methods=['POST'])
def submit_tryon_job():
    """
    Submit a Virtual Try-On Job
    ---
    consumes:
      - multipart/form-data
    parameters:
      - in: formData
        name: garment_image
        type: file
        required: true
        description: The uploaded clothing item (immutable source of truth).
      - in: formData
        name: model_image
        type: file
        required: false
        description: Optional uploaded model photo. If omitted, Nano Banana generates demographic model.
      - in: formData
        name: garment_category
        type: string
        required: false
        default: tops
        enum: [tops, bottoms, one-pieces, auto]
      - in: formData
        name: model_ethnicity
        type: string
        required: false
        default: South Asian
        enum: [South Asian, East Asian, Black, Caucasian, Hispanic, Middle Eastern]
      - in: formData
        name: model_gender
        type: string
        required: false
        default: female
        enum: [female, male]
      - in: formData
        name: model_pose
        type: string
        required: false
        default: standing full body front view
      - in: formData
        name: model_prompt
        type: string
        required: false
        description: Custom prompt for Nano Banana model generation.
    responses:
      202:
        description: Try-on job accepted and queued for processing.
      400:
        description: Invalid parameters or missing garment image.
    """
    if 'garment_image' not in request.files:
        return jsonify({"error": "Missing required 'garment_image' file"}), 400

    garment_file = request.files['garment_image']
    if not (garment_file and is_allowed_file(garment_file.filename)):
        return jsonify({"error": "Invalid garment image format. Supported: PNG, JPG, JPEG, WEBP"}), 400

    job_id = uuid.uuid4().hex
    g_ext = garment_file.filename.rsplit('.', 1)[1].lower()
    garment_filename = f"{job_id}_garment.{g_ext}"
    garment_save_path = UPLOADS_DIR / garment_filename
    garment_file.save(garment_save_path)

    # Check model source
    model_source = "nano_banana"
    model_filename = None

    if 'model_image' in request.files and request.files['model_image'].filename:
        model_file = request.files['model_image']
        if is_allowed_file(model_file.filename):
            m_ext = model_file.filename.rsplit('.', 1)[1].lower()
            model_filename = f"{job_id}_model.{m_ext}"
            model_file.save(UPLOADS_DIR / model_filename)
            model_source = "upload"

    category = request.form.get('garment_category', 'tops')
    ethnicity = request.form.get('model_ethnicity', 'South Asian')
    gender = request.form.get('model_gender', 'female')
    pose = request.form.get('model_pose', 'standing full body front view')
    prompt = request.form.get('model_prompt', None)

    # Save initial Job to Database
    session = SessionLocal()
    try:
        new_job = TryOnJob(
            id=job_id,
            garment_image_path=garment_filename,
            model_image_path=model_filename,
            garment_category=category,
            model_source=model_source,
            model_ethnicity=ethnicity,
            model_gender=gender,
            model_pose=pose,
            model_prompt=prompt,
            status=JobStatus.PENDING.value
        )
        session.add(new_job)
        session.commit()
    except Exception as e:
        session.rollback()
        return jsonify({"error": f"Database error: {str(e)}"}), 500
    finally:
        session.close()

    # Dispatch to background Celery worker
    process_tryon_task.delay(job_id)

    return jsonify({
        "message": "Try-on pipeline job accepted.",
        "job_id": job_id,
        "status": "PENDING",
        "model_source": model_source,
        "status_url": f"/api/v1/jobs/{job_id}"
    }), 202


@app.route('/api/v1/jobs/<job_id>', methods=['GET'])
def get_job_status(job_id):
    """
    Get Job Status & 8-Dimension Fidelity Metrics
    ---
    parameters:
      - in: path
        name: job_id
        type: string
        required: true
    responses:
      200:
        description: Job telemetry and status
      404:
        description: Job not found
    """
    session = SessionLocal()
    job = session.query(TryOnJob).filter(TryOnJob.id == job_id).first()
    session.close()

    if not job:
        return jsonify({"error": f"Job {job_id} not found"}), 404

    return jsonify(job.to_dict()), 200


@app.route('/api/v1/jobs', methods=['GET'])
def list_jobs():
    """
    List All Try-On Jobs & Telemetry History
    ---
    responses:
      200:
        description: Array of jobs with telemetry
    """
    session = SessionLocal()
    jobs = session.query(TryOnJob).order_by(TryOnJob.created_at.desc()).limit(50).all()
    data = [job.to_dict() for job in jobs]
    session.close()
    return jsonify({"count": len(data), "jobs": data}), 200


@app.route('/api/v1/validate-fidelity', methods=['POST'])
def standalone_fidelity_validation():
    """
    Standalone 8-Dimension Garment Fidelity Validation QA Gate
    ---
    consumes:
      - multipart/form-data
    parameters:
      - in: formData
        name: source_garment
        type: file
        required: true
      - in: formData
        name: generated_image
        type: file
        required: true
      - in: formData
        name: category
        type: string
        default: tops
    responses:
      200:
        description: 8-Dimension score breakdown
    """
    if 'source_garment' not in request.files or 'generated_image' not in request.files:
        return jsonify({"error": "Both 'source_garment' and 'generated_image' files are required"}), 400

    source_file = request.files['source_garment']
    gen_file = request.files['generated_image']
    category = request.form.get('category', 'tops')

    temp_source = UPLOADS_DIR / f"temp_qa_src_{uuid.uuid4().hex}.png"
    temp_gen = UPLOADS_DIR / f"temp_qa_gen_{uuid.uuid4().hex}.png"

    source_file.save(temp_source)
    gen_file.save(temp_gen)

    from services.fidelity_validator import GarmentFidelityValidator
    validator = GarmentFidelityValidator()
    result = validator.evaluate(temp_source, temp_gen, category=category)

    # Clean up temp files
    try:
        temp_source.unlink(missing_ok=True)
        temp_gen.unlink(missing_ok=True)
    except Exception:
        pass

    return jsonify(result), 200


@app.route('/api/v1/assets/<folder>/<filename>', methods=['GET'])
def get_asset(folder, filename):
    """
    Retrieve Image Assets
    ---
    parameters:
      - in: path
        name: folder
        type: string
        enum: [uploads, models, outputs]
      - in: path
        name: filename
        type: string
    responses:
      200:
        description: Image asset stream
      404:
        description: Asset not found
    """
    target_dir = {
        "uploads": UPLOADS_DIR,
        "models": MODELS_DIR,
        "outputs": OUTPUTS_DIR
    }.get(folder)

    if not target_dir:
        return jsonify({"error": "Invalid asset folder"}), 404

    return send_from_directory(target_dir, secure_filename(filename))


if __name__ == '__main__':
    port = int(os.getenv("PORT", 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
