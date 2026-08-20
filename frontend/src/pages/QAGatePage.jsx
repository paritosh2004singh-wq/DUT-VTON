import React, { useState } from 'react';
import { ShieldCheck, Upload, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import QAMetricsCard from '../components/QAMetricsCard';

export default function QAGatePage() {
  const [sourceFile, setSourceFile] = useState(null);
  const [sourcePreview, setSourcePreview] = useState(null);

  const [genFile, setGenFile] = useState(null);
  const [genPreview, setGenPreview] = useState(null);

  const [category, setCategory] = useState('tops');
  const [loading, setLoading] = useState(false);
  const [qaResult, setQaResult] = useState(null);
  const [error, setError] = useState('');

  const handleSourceUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSourceFile(file);
      const r = new FileReader();
      r.onload = (ev) => setSourcePreview(ev.target.result);
      r.readAsDataURL(file);
    }
  };

  const handleGenUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setGenFile(file);
      const r = new FileReader();
      r.onload = (ev) => setGenPreview(ev.target.result);
      r.readAsDataURL(file);
    }
  };

  const handleValidate = async (e) => {
    e.preventDefault();
    setError('');
    setQaResult(null);

    if (!sourceFile || !genFile) {
      setError('Please upload both the original garment and the generated image.');
      return;
    }

    setLoading(true);
    const fd = new FormData();
    fd.append('source_garment', sourceFile);
    fd.append('generated_image', genFile);
    fd.append('category', category);

    try {
      const res = await fetch('/api/v1/validate-fidelity', {
        method: 'POST',
        body: fd
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'QA validation failed');
      setQaResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
      <div className="border-b border-slate-800 pb-5">
        <h2 className="font-heading font-bold text-2xl text-white flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-[#00ff66]" />
          8-Dimension Garment Fidelity QA Gate
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Automated evaluation matrix verifying Color, Shape, Structure, Pattern, and Texture retention
        </p>
      </div>

      <form onSubmit={handleValidate} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Source Garment */}
          <div className="bg-[#0e1217] border border-slate-800 rounded-2xl p-5 space-y-3">
            <label className="text-xs font-mono font-semibold uppercase text-slate-300">
              1. Original Garment (Source of Truth)
            </label>
            <label className="border border-dashed border-slate-800 hover:border-[#00ff66]/50 bg-slate-900/50 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer min-h-[180px] transition-all">
              <input type="file" onChange={handleSourceUpload} accept="image/*" className="hidden" />
              {sourcePreview ? (
                <img src={sourcePreview} alt="Source" className="max-h-40 object-contain rounded" />
              ) : (
                <div className="text-center text-slate-500 text-xs">
                  <Upload className="w-6 h-6 mx-auto mb-2 text-[#00ff66]" />
                  <span>Upload original clothing photo</span>
                </div>
              )}
            </label>
          </div>

          {/* Generated Image */}
          <div className="bg-[#0e1217] border border-slate-800 rounded-2xl p-5 space-y-3">
            <label className="text-xs font-mono font-semibold uppercase text-slate-300">
              2. Generated Try-On Image (Output)
            </label>
            <label className="border border-dashed border-slate-800 hover:border-[#00ff66]/50 bg-slate-900/50 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer min-h-[180px] transition-all">
              <input type="file" onChange={handleGenUpload} accept="image/*" className="hidden" />
              {genPreview ? (
                <img src={genPreview} alt="Generated" className="max-h-40 object-contain rounded" />
              ) : (
                <div className="text-center text-slate-500 text-xs">
                  <Upload className="w-6 h-6 mx-auto mb-2 text-[#00ff66]" />
                  <span>Upload AI try-on render</span>
                </div>
              )}
            </label>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-mono flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#00ff66] hover:bg-[#26ff7b] disabled:bg-slate-800 text-black font-heading font-bold py-3.5 px-6 rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,255,102,0.3)]"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{loading ? 'ANALYZING FIDELITY...' : 'EVALUATE 8-DIMENSION FIDELITY'}</span>
        </button>
      </form>

      {/* QA RESULT */}
      {qaResult && (
        <div className="pt-4">
          <QAMetricsCard
            score={qaResult.composite_score}
            metrics={qaResult.metrics}
            failureReason={qaResult.failure_reason}
          />
        </div>
      )}
    </main>
  );
}
