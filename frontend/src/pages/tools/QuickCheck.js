import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Zap, AlertCircle, Loader } from 'lucide-react';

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

export default function QuickCheck() {
  const navigate = useNavigate();
  const [age, setAge]         = useState('');
  const [service, setService] = useState('');
  const [income, setIncome]   = useState('');
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const handleCheck = async () => {
    if (!service) { setError('Please select a service type.'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const query = `eligible for ${service} age ${age} income ${income}`;
      const res = await fetch(`${API}/api/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query }),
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
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </button>
          <Zap size={22} className="text-orange-500" />
          <h1 className="text-xl font-bold text-gray-800">Quick Eligibility Check</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8 space-y-5">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-bold text-gray-700 mb-4">Check Eligibility Instantly</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Service Type *</label>
              <select value={service} onChange={e => setService(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500">
                <option value="">Select a service</option>
                {SERVICES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Applicant Age</label>
                <input type="number" value={age} onChange={e => setAge(e.target.value)}
                  placeholder="e.g. 62"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Annual Income (₹)</label>
                <input type="number" value={income} onChange={e => setIncome(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500" />
              </div>
            </div>
          </div>

          <button onClick={handleCheck} disabled={loading}
            className="mt-5 w-full py-2.5 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2">
            {loading
              ? <><Loader size={16} className="animate-spin" /><span>Checking…</span></>
              : <><Zap size={16} /><span>Check Eligibility</span></>}
          </button>
        </div>

        {error && (
          <div className="flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            <AlertCircle size={16} /><span>{error}</span>
          </div>
        )}

        {result && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <p className="text-sm font-semibold text-gray-700 mb-3">{result.reply}</p>
            {result.items?.length > 0 && (
              <ul className="space-y-1.5">
                {result.items.map((item, i) => (
                  <li key={i} className="text-sm bg-orange-50 border border-orange-100 rounded-lg px-3 py-2 text-gray-800 font-mono">
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
