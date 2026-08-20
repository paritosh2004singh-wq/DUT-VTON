import React, { useState } from 'react';
import { Sparkles, AlertCircle } from 'lucide-react';
import GarmentUploader from '../components/GarmentUploader';
import ModelConfigurator from '../components/ModelConfigurator';
import PipelineProgress from '../components/PipelineProgress';
import ResultCanvas from '../components/ResultCanvas';

export default function StudioPage() {
  // Garment State
  const [garmentFile, setGarmentFile] = useState(null);
  const [garmentPreview, setGarmentPreview] = useState(null);
  const [category, setCategory] = useState('tops');

  // Model State
  const [modelSource, setModelSource] = useState('nano_banana'); // 'nano_banana' | 'upload'
  const [gender, setGender] = useState('female');
  const [ethnicity, setEthnicity] = useState('South Asian');
  const [pose, setPose] = useState('standing full body front view');
  const [customModelFile, setCustomModelFile] = useState(null);
  const [customModelPreview, setCustomModelPreview] = useState(null);

  // Pipeline Status State
  const [isProcessing, setIsProcessing] = useState(false);
  const [jobStatus, setJobStatus] = useState('IDLE'); // 'IDLE' | 'PENDING' | 'GENERATING_MODEL' | 'RUNNING_VTON' | 'VALIDATING_FIDELITY' | 'COMPLETED' | 'FAILED'
  const [jobData, setJobData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!garmentFile) {
      setErrorMessage('Please upload a garment image before generating.');
      return;
    }

    if (modelSource === 'upload' && !customModelFile) {
      setErrorMessage('Please upload a custom model image or switch to AI Model Synthesis.');
      return;
    }

    const formData = new FormData();
    formData.append('garment_image', garmentFile);
    formData.append('garment_category', category);
    formData.append('model_source', modelSource);

    if (modelSource === 'nano_banana') {
      formData.append('model_gender', gender);
      formData.append('model_ethnicity', ethnicity);
      formData.append('model_pose', pose);
    } else if (customModelFile) {
      formData.append('model_image', customModelFile);
    }

    setIsProcessing(true);
    setJobStatus('PENDING');

    try {
      const res = await fetch('/api/v1/try-on', {
        method: 'POST',
        body: formData
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to initiate try-on job.');

      pollJobStatus(data.job_id);
    } catch (err) {
      setIsProcessing(false);
      setJobStatus('FAILED');
      setErrorMessage(err.message);
    }
  };

  const pollJobStatus = async (jobId) => {
    try {
      const res = await fetch(`/api/v1/jobs/${jobId}`);
      const data = await res.json();

      setJobStatus(data.status);

      if (data.status === 'COMPLETED' || data.status === 'COMPLETED_WITH_WARNINGS') {
        setJobData(data);
        setIsProcessing(false);
      } else if (data.status === 'FAILED') {
        setIsProcessing(false);
        setErrorMessage(data.failure_reason || 'Generation failed during processing.');
      } else {
        setTimeout(() => pollJobStatus(jobId), 1800);
      }
    } catch (err) {
      setIsProcessing(false);
      setJobStatus('FAILED');
      setErrorMessage(err.message);
    }
  };

  const handleReset = () => {
    setIsProcessing(false);
    setJobStatus('IDLE');
    setJobData(null);
    setErrorMessage('');
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: STUDIO CONFIGURATION PANEL */}
        <div className="lg:col-span-5 bg-[#0e1217] border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="font-heading font-bold text-lg text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#00ff66]" />
                Studio Studio Controls
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure garment preservation & demographic models
              </p>
            </div>
            <span className="text-[10px] font-mono uppercase bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30 px-2 py-1 rounded font-bold">
              v1.5 API
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Upload Garment */}
            <GarmentUploader
              garmentFile={garmentFile}
              setGarmentFile={setGarmentFile}
              garmentPreview={garmentPreview}
              setGarmentPreview={setGarmentPreview}
              category={category}
              setCategory={setCategory}
            />

            {/* Step 2: Model & Demographic Setup */}
            <ModelConfigurator
              modelSource={modelSource}
              setModelSource={setModelSource}
              gender={gender}
              setGender={setGender}
              ethnicity={ethnicity}
              setEthnicity={setEthnicity}
              pose={pose}
              setPose={setPose}
              customModelFile={customModelFile}
              setCustomModelFile={setCustomModelFile}
              customModelPreview={customModelPreview}
              setCustomModelPreview={setCustomModelPreview}
            />

            {/* Error Display */}
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Launch Button */}
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full bg-[#00ff66] hover:bg-[#26ff7b] disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-black font-heading font-bold py-4 px-6 rounded-xl text-base tracking-wide transition-all duration-200 flex items-center justify-center gap-2.5 shadow-[0_0_25px_rgba(0,255,102,0.35)] hover:shadow-[0_0_35px_rgba(0,255,102,0.6)] hover:-translate-y-0.5"
            >
              <Sparkles className="w-5 h-5" />
              <span>{isProcessing ? 'GENERATING TRY-ON...' : '⚡ GENERATE VIRTUAL TRY-ON'}</span>
            </button>
          </form>
        </div>

        {/* RIGHT COLUMN: PREVIEW & LIVE CANVAS */}
        <div className="lg:col-span-7 bg-[#0e1217] border border-slate-800 rounded-2xl min-h-[620px] flex flex-col relative overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0a0d11]">
            <h3 className="font-heading font-semibold text-sm text-slate-200 flex items-center gap-2">
              <span>👁️</span> Studio Canvas
            </h3>
            <span
              className={`text-[10px] font-mono uppercase px-2.5 py-1 rounded font-bold border ${
                jobStatus === 'COMPLETED'
                  ? 'bg-[#00ff66]/10 text-[#00ff66] border-[#00ff66]/30'
                  : jobStatus === 'COMPLETED_WITH_WARNINGS'
                  ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                  : isProcessing
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 animate-pulse'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}
            >
              {jobStatus}
            </span>
          </div>

          <div className="flex-1 p-8 flex flex-col items-center justify-center bg-[#07090c] bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px]">
            {isProcessing ? (
              <PipelineProgress status={jobStatus} modelSource={modelSource} />
            ) : jobData && (jobStatus === 'COMPLETED' || jobStatus === 'COMPLETED_WITH_WARNINGS') ? (
              <ResultCanvas
                jobData={jobData}
                garmentPreview={garmentPreview}
                onReset={handleReset}
              />
            ) : (
              /* EMPTY IDLE STATE */
              <div className="text-center max-w-sm flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#00ff66]/10 border border-[#00ff66]/30 text-[#00ff66] flex items-center justify-center text-2xl shadow-[0_0_25px_rgba(0,255,102,0.15)]">
                  ✨
                </div>
                <div>
                  <h4 className="font-heading font-bold text-lg text-white">
                    Fashion Studio Ready
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    Upload a garment on the left and select your model demographics. The closed-loop QA gate ensures zero distortion of your clothing.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
