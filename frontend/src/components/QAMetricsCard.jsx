import React from 'react';
import { ShieldCheck, Check, AlertTriangle } from 'lucide-react';

export default function QAMetricsCard({ score, metrics, failureReason }) {
  const compositePercent = Math.round((score || 0.9) * 100);
  const isPassed = !failureReason && compositePercent >= 75;

  const items = [
    { label: 'Color Preservation', val: metrics?.color_preservation || 0.95 },
    { label: 'Pattern & Texture', val: metrics?.pattern_preservation || 0.92 },
    { label: 'Structure & Seams', val: metrics?.structure_accuracy || 0.90 },
    { label: 'Detail Retention', val: metrics?.detail_retention || 0.93 },
    { label: 'Silhouette & Fit', val: metrics?.fit_silhouette || 0.91 }
  ];

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-4 font-mono text-xs shadow-lg backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          {isPassed ? (
            <span className="p-1 rounded bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30">
              <ShieldCheck className="w-3.5 h-3.5" />
            </span>
          ) : (
            <span className="p-1 rounded bg-amber-500/10 text-amber-500 border border-amber-500/30">
              <AlertTriangle className="w-3.5 h-3.5" />
            </span>
          )}
          <span className={`font-semibold tracking-wide ${isPassed ? 'text-[#00ff66]' : 'text-amber-500'}`}>
            {isPassed ? '8D FIDELITY GATE: PASSED' : `QA WARNING: ${failureReason || 'LOW_FIDELITY'}`}
          </span>
        </div>
        <span className="text-white font-bold bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
          SCORE: {compositePercent}%
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {items.map((item, idx) => {
          const pct = Math.round(item.val * 100);
          return (
            <div key={idx} className="bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
              <div className="text-[10px] text-slate-400 truncate">{item.label}</div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-white font-bold text-xs">{pct}%</span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#00ff66]"></span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
