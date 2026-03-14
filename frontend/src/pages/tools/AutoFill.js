import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, Loader, AlertCircle, CheckCircle } from 'lucide-react';

const API = 'http://127.0.0.1:8000';

export default function AutoFill() {
  const navigate = useNavigate();
  const [appId, setAppId]   = useState('');
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const handleFetch = async () => {
    if (!appId.trim()) { setError('Enter an Application ID.'); return; }
    setLoading(true); setError(''); setData(null);
    try {
      const res = await fetch(`${API}/api/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: `Check ${appId.trim().toUpperCase()}` }),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const json = await res.json();
      if (json.items?.length > 0) setData(json);
      else setError(json.reply || 'Application not found.');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center space-x-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg"><ArrowLeft size={20} /></button>
          <Sparkles size={22} className="text-yellow-500" />
          <h1 className="text-xl font-bold text-gray-800">Auto Fill Details</h1>
        </div>
      </div>
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-5">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-600 mb-4">Enter an Application ID to auto-fetch and display its details.</p>
          <div className="flex space-x-3">
            <input value={appId} onChange={e => setAppId(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleFetch()}
              placeholder="e.g. APP-2024-1234"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500" />
            <button onClick={handleFetch} disabled={loading}
              className="px-5 py-2 bg-yellow-500 text-white rounded-lg font-semibold hover:bg-yellow-600 disabled:opacity-50 transition-colors flex items-center space-x-2">
              {loading ? <Loader size={16} className="animate-spin" /> : <Sparkles size={16} />}
              <span>Fetch</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            <AlertCircle size={16} /><span>{error}</span>
          </div>
        )}

        {data && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center space-x-2 mb-4">
              <CheckCircle size={20} className="text-green-600" />
              <h3 className="font-bold text-gray-800">{data.reply}</h3>
            </div>
            <ul className="space-y-2">
              {data.items.map((item, i) => (
                <li key={i} className="text-sm bg-yellow-50 border border-yellow-100 rounded-lg px-3 py-2 font-mono text-gray-800">
                  {item}
                </li>
              ))}
            </ul>
            <button onClick={() => navigate('/application')}
              className="mt-5 w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors">
              Open New Application Form →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
