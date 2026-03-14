// ScanDocuments.js
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Scan, Upload, CheckCircle, FileText } from 'lucide-react';

export default function ScanDocuments() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [scanned, setScanned] = useState([]);
  const [scanning, setScanning] = useState(false);

  const handleFiles = async (fileList) => {
    setScanning(true);
    const results = [];
    for (const file of Array.from(fileList)) {
      await new Promise(r => setTimeout(r, 600)); // simulate scan
      results.push({
        name: file.name,
        size: (file.size / 1024).toFixed(1) + ' KB',
        type: file.type || 'unknown',
        status: 'Scanned ✅',
      });
    }
    setScanned(prev => [...prev, ...results]);
    setScanning(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center space-x-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg"><ArrowLeft size={20} /></button>
          <Scan size={22} className="text-blue-600" />
          <h1 className="text-xl font-bold text-gray-800">Scan Documents</h1>
        </div>
      </div>
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-5">
        <div
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-blue-300 hover:border-blue-500 hover:bg-blue-50/30 rounded-xl p-10 text-center cursor-pointer transition-colors">
          <Scan size={36} className="mx-auto text-blue-500 mb-3" />
          <p className="text-sm font-semibold text-gray-700">Click to scan documents</p>
          <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG supported</p>
          <input ref={inputRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="hidden"
            onChange={e => handleFiles(e.target.files)} />
        </div>
        {scanning && (
          <div className="flex items-center space-x-2 text-blue-600 text-sm">
            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            <span>Scanning documents…</span>
          </div>
        )}
        {scanned.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-3 border-b"><h3 className="text-sm font-bold text-gray-700">Scan Results</h3></div>
            <ul className="divide-y divide-gray-100">
              {scanned.map((f, i) => (
                <li key={i} className="flex items-center space-x-3 px-5 py-3">
                  <FileText size={18} className="text-gray-400" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">{f.name}</p>
                    <p className="text-xs text-gray-400">{f.size} · {f.type}</p>
                  </div>
                  <span className="text-xs text-green-600 font-semibold">{f.status}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
