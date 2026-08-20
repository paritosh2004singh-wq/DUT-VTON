import React, { useEffect, useState } from 'react';
import { History, Download, ExternalLink, ShieldCheck, Clock, RefreshCw } from 'lucide-react';

export default function HistoryPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/v1/jobs');
      const data = await res.json();
      setJobs(data.jobs || []);
    } catch (err) {
      console.error('Failed to fetch job history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  return (
    <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-5">
        <div>
          <h2 className="font-heading font-bold text-2xl text-white flex items-center gap-2.5">
            <History className="w-6 h-6 text-[#00ff66]" />
            Generation Telemetry & History
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Auditing garment-fidelity scores, latency, and model synthesis records
          </p>
        </div>
        <button
          type="button"
          onClick={fetchJobs}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-mono text-slate-200 transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 text-center text-slate-500 font-mono text-xs">
          Loading telemetry records...
        </div>
      ) : jobs.length === 0 ? (
        <div className="py-20 text-center text-slate-500 font-mono text-xs">
          No try-on generations recorded yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <div
              key={job.job_id}
              className="bg-[#0e1217] border border-slate-800/80 rounded-2xl overflow-hidden shadow-xl hover:border-[#00ff66]/40 transition-all flex flex-col justify-between"
            >
              {/* Output Preview */}
              <div className="relative aspect-[3/4] bg-black flex items-center justify-center overflow-hidden border-b border-slate-800">
                {job.result_image_url ? (
                  <img
                    src={job.result_image_url}
                    alt="Result Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-mono text-xs text-slate-600">No Image Rendered</span>
                )}

                <span
                  className={`absolute top-3 right-3 text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold border ${
                    job.status === 'COMPLETED'
                      ? 'bg-[#00ff66]/10 text-[#00ff66] border-[#00ff66]/30'
                      : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                  }`}
                >
                  {job.status}
                </span>
              </div>

              {/* Meta Info */}
              <div className="p-4 space-y-3 font-mono text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Category:</span>
                  <span className="text-white font-semibold uppercase">{job.garment_category}</span>
                </div>

                <div className="flex items-center justify-between text-slate-400">
                  <span>Source:</span>
                  <span className="text-[#00ff66] font-semibold">{job.model_source}</span>
                </div>

                <div className="flex items-center justify-between text-slate-400">
                  <span>Fidelity Score:</span>
                  <span className="text-white font-bold">
                    {job.fidelity_score ? `${Math.round(job.fidelity_score * 100)}%` : 'N/A'}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-400">
                  <span>Latency:</span>
                  <span className="text-slate-300">{job.latency_seconds ? `${job.latency_seconds}s` : 'N/A'}</span>
                </div>

                {job.result_image_url && (
                  <a
                    href={job.result_image_url}
                    download={`tryon_${job.job_id}.png`}
                    className="mt-2 w-full py-2.5 bg-slate-900 hover:bg-[#00ff66] hover:text-black border border-slate-800 hover:border-[#00ff66] text-slate-200 rounded-xl font-heading font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" /> Download Asset
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
