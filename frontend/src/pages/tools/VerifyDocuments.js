import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileSearch, CheckCircle, XCircle, Loader, AlertCircle } from 'lucide-react';

const API = 'http://127.0.0.1:8000';
const SERVICES = [
  { value: 'pension',              label: 'Old Age Pension'      },
  { value: 'ration_card',          label: 'Ration Card'          },
  { value: 'driving_license',      label: 'Driving License'      },
  { value: 'birth_certificate',    label: 'Birth Certificate'    },
  { value: 'income_certificate',   label: 'Income Certificate'   },
  { value: 'caste_certificate',    label: 'Caste Certificate'    },
  { value: 'domicile_certificate', label: 'Domicile Certificate' },
];

export default function VerifyDocuments() {
  const navigate = useNavigate();
  const [service, setService]   = useState('');
  const [result, setResult]     = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const handleVerify = async () => {
    if (!service) { setError('Please select a service type.'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await fetch(`${API}/api/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: `${service} documents` }),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      setResult(await res.json());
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
          <FileSearch size={22} className="text-indigo-600" />
          <h1 className="text-xl font-bold text-gray-800">Verify Documents</h1>
        </div>
      </div>
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-5">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <p className="text-sm text-gray-600 mb-4">Select a service to see the required document checklist.</p>
          <select value={service} onChange={e => setService(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-4">
            <option value="">Select service type</option>
            {SERVICES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <button onClick={handleVerify} disabled={loading}
            className="w-full py-2.5 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2">
            {loading
              ? <><Loader size={16} className="animate-spin" /><span>Loading…</span></>
              : <><FileSearch size={16} /><span>Get Document Checklist</span></>}
          </button>
        </div>

        {error && (
          <div className="flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            <AlertCircle size={16} /><span>{error}</span>
          </div>
        )}

        {result && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-gray-800 mb-4">{result.reply}</h3>
            <ul className="space-y-2">
              {result.items?.map((item, i) => (
                <li key={i} className="flex items-center space-x-3 bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-2.5">
                  <CheckCircle size={16} className="text-indigo-500 flex-shrink-0" />
                  <span className="text-sm text-gray-800">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
