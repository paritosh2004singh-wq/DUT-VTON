import React, { useRef } from 'react';
import { User, Sparkles, Image as ImageIcon, X, Wand2 } from 'lucide-react';

export default function ModelConfigurator({
  modelSource,
  setModelSource,
  gender,
  setGender,
  ethnicity,
  setEthnicity,
  pose,
  setPose,
  customModelFile,
  setCustomModelFile,
  customModelPreview,
  setCustomModelPreview
}) {
  const modelInputRef = useRef(null);

  const handleCustomModelChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCustomModelFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => setCustomModelPreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveCustom = (e) => {
    e.stopPropagation();
    setCustomModelFile(null);
    setCustomModelPreview(null);
    if (modelInputRef.current) modelInputRef.current.value = '';
  };

  const ethnicities = [
    { id: 'South Asian', label: 'South Asian (Indian / Desi)', icon: '🇮🇳' },
    { id: 'East Asian', label: 'East Asian (JP / KR / CN)', icon: '🇯🇵' },
    { id: 'Black', label: 'Black / African Descent', icon: '🌍' },
    { id: 'Caucasian', label: 'Caucasian / European', icon: '🇪🇺' },
    { id: 'Hispanic', label: 'Hispanic / Latino', icon: '🇲🇽' },
    { id: 'Middle Eastern', label: 'Middle Eastern', icon: '🇦🇪' }
  ];

  const poses = [
    { id: 'standing full body front view', label: 'Front View (Catalog Standard)' },
    { id: 'three-quarter turn fashion pose', label: 'Three-Quarter Fashion Stance' },
    { id: 'walking runway stride pose', label: 'Dynamic Runway Walk' },
    { id: 'hands on hips confident pose', label: 'Hands-on-Hips Editorial' }
  ];

  return (
    <div className="space-y-4 pt-2 border-t border-slate-800/80">
      <div className="flex items-center justify-between">
        <label className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00ff66]"></span>
          2. Model Selection & Demographics
        </label>
        <span className="text-[11px] font-mono text-[#00ff66] bg-[#00ff66]/10 px-2 py-0.5 rounded border border-[#00ff66]/20">
          STAGE 1
        </span>
      </div>

      {/* Model Source Mode Toggle */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setModelSource('nano_banana')}
          className={`py-2.5 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 border ${
            modelSource === 'nano_banana'
              ? 'bg-[#00ff66]/15 border-[#00ff66] text-[#00ff66] font-semibold shadow-[0_0_15px_rgba(0,255,102,0.15)]'
              : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>⚡ AI Model Synthesis</span>
        </button>

        <button
          type="button"
          onClick={() => setModelSource('upload')}
          className={`py-2.5 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 border ${
            modelSource === 'upload'
              ? 'bg-[#00ff66]/15 border-[#00ff66] text-[#00ff66] font-semibold shadow-[0_0_15px_rgba(0,255,102,0.15)]'
              : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          <span>📁 Custom Model Upload</span>
        </button>
      </div>

      {/* NANO BANANA AI GENERATION CONTROLS */}
      {modelSource === 'nano_banana' ? (
        <div className="space-y-3.5 bg-slate-900/40 p-3.5 rounded-xl border border-slate-800/80">
          {/* Gender Switch */}
          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5 font-medium">
              Model Gender
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`py-2 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 border ${
                  gender === 'female'
                    ? 'bg-[#00ff66]/15 border-[#00ff66] text-[#00ff66] font-semibold shadow-[0_0_10px_rgba(0,255,102,0.1)]'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <span>👩 Female Model</span>
              </button>

              <button
                type="button"
                onClick={() => setGender('male')}
                className={`py-2 px-3 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-2 border ${
                  gender === 'male'
                    ? 'bg-[#00ff66]/15 border-[#00ff66] text-[#00ff66] font-semibold shadow-[0_0_10px_rgba(0,255,102,0.1)]'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <span>👨 Male Model</span>
              </button>
            </div>
          </div>

          {/* Ethnicity / Demographic */}
          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5 font-medium">
              Demographic & Ethnicity
            </label>
            <select
              value={ethnicity}
              onChange={(e) => setEthnicity(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#00ff66] focus:ring-1 focus:ring-[#00ff66] transition-all font-medium"
            >
              {ethnicities.map((eth) => (
                <option key={eth.id} value={eth.id}>
                  {eth.icon} {eth.label}
                </option>
              ))}
            </select>
          </div>

          {/* Pose */}
          <div>
            <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5 font-medium">
              Studio Pose & Camera
            </label>
            <select
              value={pose}
              onChange={(e) => setPose(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:border-[#00ff66] focus:ring-1 focus:ring-[#00ff66] transition-all font-medium"
            >
              {poses.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        /* CUSTOM MODEL UPLOAD ZONE */
        <div
          onClick={() => modelInputRef.current?.click()}
          className={`relative group rounded-xl border border-dashed transition-all duration-300 cursor-pointer overflow-hidden p-4 text-center ${
            customModelPreview
              ? 'border-[#00ff66]/40 bg-black/40'
              : 'border-slate-800 bg-slate-900/50 hover:border-[#00ff66]/50 hover:bg-slate-900/80'
          }`}
        >
          <input
            ref={modelInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleCustomModelChange}
            className="hidden"
          />

          {customModelPreview ? (
            <div className="relative group/preview">
              <img
                src={customModelPreview}
                alt="Model Preview"
                className="max-h-48 w-full object-contain rounded-lg mx-auto shadow-md"
              />
              <button
                type="button"
                onClick={handleRemoveCustom}
                className="absolute top-2 right-2 bg-black/80 hover:bg-rose-600 text-white p-1.5 rounded-md text-xs font-mono transition-colors flex items-center gap-1 border border-slate-700 hover:border-rose-500"
              >
                <X className="w-3.5 h-3.5" /> Remove
              </button>
            </div>
          ) : (
            <div className="py-4 flex flex-col items-center justify-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-slate-800/80 text-slate-300 flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="font-heading font-semibold text-slate-200 text-xs">
                  Upload Model Photo
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Full body or portrait photo
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
