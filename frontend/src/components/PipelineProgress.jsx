import React, { useEffect, useState } from 'react';
import { Loader2, CheckCircle2, Cpu, Sparkles, Wand2, ShieldCheck, Clock } from 'lucide-react';

export default function PipelineProgress({ status, modelSource }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}s`;
  };

  const steps = [
    {
      id: 'PENDING',
      title: 'Preprocessing & Mask Extraction',
      desc: 'Normalizing garment geometry & alpha masks',
      icon: Cpu
    },
    ...(modelSource === 'nano_banana'
      ? [
          {
            id: 'GENERATING_MODEL',
            title: 'Nano Banana Model Synthesis',
            desc: 'Synthesizing studio demographic model in ~2s',
            icon: Sparkles
          }
        ]
      : []),
    {
      id: 'RUNNING_VTON',
      title: 'FASHN Cloud Pixel Draping',
      desc: 'Executing tryon-max neural garment preservation',
      icon: Wand2
    },
    {
      id: 'VALIDATING_FIDELITY',
      title: '8-Dimension Fidelity QA Gate',
      desc: 'Scoring color, texture, silhouette & edge contours',
      icon: ShieldCheck
    }
  ];

  const getStepState = (stepIndex, stepId) => {
    const statusOrder = [
      'PENDING',
      ...(modelSource === 'nano_banana' ? ['GENERATING_MODEL'] : []),
      'RUNNING_VTON',
      'VALIDATING_FIDELITY',
      'COMPLETED'
    ];

    const currentIndex = statusOrder.indexOf(status);
    const thisIndex = statusOrder.indexOf(stepId);

    if (currentIndex > thisIndex) return 'done';
    if (currentIndex === thisIndex) return 'active';
    return 'idle';
  };

  return (
    <div className="w-full max-w-md bg-slate-900/90 border border-slate-800/80 rounded-2xl p-6 shadow-2xl backdrop-blur-xl space-y-5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 font-mono text-xs">
        <div className="flex items-center gap-2 text-[#00ff66]">
          <span className="w-2 h-2 rounded-full bg-[#00ff66] animate-ping"></span>
          <span className="font-semibold tracking-wider">GENERATION IN PROGRESS</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <Clock className="w-3.5 h-3.5 text-[#00ff66]" />
          <span>{formatTime(seconds)}</span>
        </div>
      </div>

      <div className="space-y-4">
        {steps.map((step, idx) => {
          const state = getStepState(idx, step.id);
          const Icon = step.icon;

          return (
            <div
              key={step.id}
              className={`flex items-start gap-3.5 transition-all duration-300 ${
                state === 'active'
                  ? 'text-white'
                  : state === 'done'
                  ? 'text-[#6ee7b7]'
                  : 'text-slate-500 opacity-60'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                  state === 'active'
                    ? 'bg-[#00ff66]/15 border border-[#00ff66] text-[#00ff66] shadow-[0_0_15px_rgba(0,255,102,0.3)] animate-pulse'
                    : state === 'done'
                    ? 'bg-[#00ff66] text-black font-bold'
                    : 'bg-slate-800/60 border border-slate-700 text-slate-400'
                }`}
              >
                {state === 'done' ? (
                  <CheckCircle2 className="w-4 h-4 text-black" />
                ) : state === 'active' ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#00ff66]" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>

              <div className="flex-1">
                <p className="font-heading text-xs font-semibold tracking-tight">
                  {step.title}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
