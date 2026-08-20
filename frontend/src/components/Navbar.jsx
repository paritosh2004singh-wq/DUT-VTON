import React from 'react';
import { NavLink } from 'react-router-dom';
import { Sparkles, History, ShieldCheck, Cpu } from 'lucide-react';

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#0c0f14]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-8">
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-lg bg-[#07090c] border border-[#00ff66] flex items-center justify-center text-[#00ff66] font-mono font-bold text-lg shadow-[0_0_15px_rgba(0,255,102,0.3)] transition-transform group-hover:scale-105">
              F
            </div>
            <div className="flex items-center gap-2">
              <span className="font-heading font-bold text-xl tracking-tight text-white">
                FASHN<span className="text-[#00ff66]">.STUDIO</span>
              </span>
              <span className="text-[10px] font-mono uppercase bg-[#00ff66]/10 text-[#00ff66] border border-[#00ff66]/30 px-1.5 py-0.5 rounded font-semibold tracking-wider">
                v1.5 PRO
              </span>
            </div>
          </NavLink>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-1.5 rounded-md text-sm font-medium transition-all ${
                  isActive
                    ? 'text-[#00ff66] bg-[#00ff66]/10 border border-[#00ff66]/20 font-semibold shadow-[0_0_12px_rgba(0,255,102,0.1)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`
              }
            >
              <Sparkles className="w-4 h-4 text-[#00ff66]" />
              Studio Try-On
            </NavLink>

            <NavLink
              to="/history"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-1.5 rounded-md text-sm font-medium transition-all ${
                  isActive
                    ? 'text-[#00ff66] bg-[#00ff66]/10 border border-[#00ff66]/20 font-semibold shadow-[0_0_12px_rgba(0,255,102,0.1)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`
              }
            >
              <History className="w-4 h-4" />
              History & Telemetry
            </NavLink>

            <NavLink
              to="/qa-gate"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-1.5 rounded-md text-sm font-medium transition-all ${
                  isActive
                    ? 'text-[#00ff66] bg-[#00ff66]/10 border border-[#00ff66]/20 font-semibold shadow-[0_0_12px_rgba(0,255,102,0.1)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`
              }
            >
              <ShieldCheck className="w-4 h-4" />
              8D Fidelity QA
            </NavLink>
          </nav>
        </div>

        {/* Live Status Indicators */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-300">
            <span className="w-2 h-2 rounded-full bg-[#00ff66] animate-pulse shadow-[0_0_8px_#00ff66]"></span>
            <span>FASHN CLOUD</span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00ff66]/10 border border-[#00ff66]/30 text-xs font-mono text-[#00ff66]">
            <Cpu className="w-3.5 h-3.5" />
            <span>NANO LITE</span>
          </div>
        </div>
      </div>
    </header>
  );
}
