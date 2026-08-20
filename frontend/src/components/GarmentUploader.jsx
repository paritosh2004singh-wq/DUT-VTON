import React, { useRef } from 'react';
import { Upload, X, Shirt, Layers } from 'lucide-react';

export default function GarmentUploader({
  garmentFile,
  setGarmentFile,
  garmentPreview,
  setGarmentPreview,
  category,
  setCategory
}) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setGarmentFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => setGarmentPreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    setGarmentFile(null);
    setGarmentPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const categories = [
    { id: 'tops', label: 'Tops / Shirts', icon: '👕' },
    { id: 'bottoms', label: 'Pants / Bottoms', icon: '👖' },
    { id: 'one-pieces', label: 'Dresses / Jumpsuits', icon: '👗' }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#00ff66]"></span>
          1. Upload Garment (Source of Truth)
        </label>
        <span className="text-[11px] font-mono text-slate-500">PNG / JPG / WEBP</span>
      </div>

      {/* Upload Drop Area */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className={`relative group rounded-xl border border-dashed transition-all duration-300 cursor-pointer overflow-hidden p-5 text-center ${
          garmentPreview
            ? 'border-[#00ff66]/40 bg-black/40'
            : 'border-slate-800 bg-slate-900/50 hover:border-[#00ff66]/50 hover:bg-slate-900/80 hover:shadow-[0_0_25px_rgba(0,255,102,0.08)]'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        {garmentPreview ? (
          <div className="relative group/preview">
            <img
              src={garmentPreview}
              alt="Garment Preview"
              className="max-h-56 w-full object-contain rounded-lg mx-auto shadow-md"
            />
            <button
              type="button"
              onClick={handleRemove}
              className="absolute top-2 right-2 bg-black/80 hover:bg-rose-600 text-white p-1.5 rounded-md text-xs font-mono transition-colors flex items-center gap-1 border border-slate-700 hover:border-rose-500"
            >
              <X className="w-3.5 h-3.5" /> Remove
            </button>
          </div>
        ) : (
          <div className="py-6 flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#00ff66]/10 border border-[#00ff66]/30 text-[#00ff66] flex items-center justify-center transition-transform group-hover:scale-110 shadow-[0_0_15px_rgba(0,255,102,0.15)]">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <p className="font-heading font-semibold text-slate-200 text-sm">
                Drop your garment image here
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Drag and drop or browse from device (Max 32MB)
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Category Pills */}
      <div>
        <label className="text-[11px] font-mono uppercase text-slate-400 block mb-2 font-medium">
          Garment Category
        </label>
        <div className="grid grid-cols-3 gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-2.5 rounded-lg text-xs font-medium transition-all flex items-center justify-center gap-1.5 border ${
                category === cat.id
                  ? 'bg-[#00ff66]/15 border-[#00ff66] text-[#00ff66] font-semibold shadow-[0_0_12px_rgba(0,255,102,0.15)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
