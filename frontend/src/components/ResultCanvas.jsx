import React, { useState } from 'react';
import { Download, RefreshCw, ExternalLink, Eye, Check } from 'lucide-react';
import QAMetricsCard from './QAMetricsCard';

export default function ResultCanvas({ jobData, garmentPreview, onReset }) {
  const [viewMode, setViewMode] = useState('result'); // 'result' | 'garment' | 'model'

  const resultImageUrl = jobData?.result_image_url || '';
  const modelImageUrl = jobData?.model_image_url || '';

  const handleDownload = async () => {
    try {
      const response = await fetch(resultImageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `fashn_tryon_${jobData?.job_id || Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      // Fallback
      window.open(resultImageUrl, '_blank');
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-5">
      {/* View Switcher Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl">
        <button
          type="button"
          onClick={() => setViewMode('result')}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
            viewMode === 'result'
              ? 'bg-[#00ff66] text-black font-bold shadow-[0_0_12px_rgba(0,255,102,0.3)]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          ✨ Try-On Output
        </button>

        {garmentPreview && (
          <button
            type="button"
            onClick={() => setViewMode('garment')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
              viewMode === 'garment'
                ? 'bg-[#00ff66] text-black font-bold shadow-[0_0_12px_rgba(0,255,102,0.3)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            👗 Source Garment
          </button>
        )}

        {modelImageUrl && (
          <button
            type="button"
            onClick={() => setViewMode('model')}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
              viewMode === 'model'
                ? 'bg-[#00ff66] text-black font-bold shadow-[0_0_12px_rgba(0,255,102,0.3)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            👤 Base Model
          </button>
        )}
      </div>

      {/* Main Image Frame */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-[#00ff66]/30 shadow-[0_0_35px_rgba(0,255,102,0.15)] max-h-[480px] bg-black/90 group">
        <img
          src={
            viewMode === 'garment'
              ? garmentPreview
              : viewMode === 'model'
              ? modelImageUrl
              : resultImageUrl
          }
          alt="Virtual Try-On Result"
          className="max-h-[480px] w-auto object-contain block mx-auto transition-transform duration-300 group-hover:scale-[1.01]"
        />

        <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] font-mono text-[#00ff66] border border-[#00ff66]/30 uppercase font-semibold">
          {viewMode === 'result' ? 'HIGH-RES COMPOSITE' : viewMode.toUpperCase()}
        </div>
      </div>

      {/* 8-Dimension Fidelity QA Matrix */}
      <div className="w-full max-w-lg">
        <QAMetricsCard
          score={jobData?.fidelity_score}
          metrics={jobData?.fidelity_metrics}
          failureReason={jobData?.failure_reason}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 w-full max-w-lg">
        <button
          type="button"
          onClick={handleDownload}
          className="flex-1 bg-[#00ff66] hover:bg-[#26ff7b] text-black font-heading font-bold py-3.5 px-4 rounded-xl text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,255,102,0.35)] hover:shadow-[0_0_30px_rgba(0,255,102,0.6)] hover:-translate-y-0.5"
        >
          <Download className="w-4 h-4" />
          <span>Download High-Res (PNG)</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-heading font-semibold py-3.5 px-4 rounded-xl text-sm transition-all flex items-center justify-center gap-1.5 hover:border-slate-600"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Try Another</span>
        </button>
      </div>
    </div>
  );
}
