import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import StudioPage from './pages/StudioPage';
import HistoryPage from './pages/HistoryPage';
import QAGatePage from './pages/QAGatePage';

export default function App() {
  return (
    <div className="min-h-screen bg-[#07090c] text-slate-100 flex flex-col">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<StudioPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/qa-gate" element={<QAGatePage />} />
        </Routes>
      </div>
    </div>
  );
}
