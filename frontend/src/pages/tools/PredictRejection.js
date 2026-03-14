import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingUp, AlertCircle, Loader } from 'lucide-react';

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

const RISK_STYLE = {
  LOW:    { bar: 'bg-green-500',  badge: 'bg-green-100 text-green-700',  label: 'Low Risk'    },
  MEDIUM: { bar: 'bg-yellow-500', badge: 'bg-yellow-100 text-yellow-700', label: 'Medium Risk' },
  HIGH:   { bar: 'bg-red-500',    badge: 'bg-red-100 text-red-700',      label: 'High Risk'   },
};

export default function PredictRejection() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', age: '', aadhaar: '', phone: '', address: '', service_type: '', income: '',
  });
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handlePredict = async () => {
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await fetch(`${API}/api/predict-rejection`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          age: parseInt(form.age) || 0,
          income: parseFloat(form.income) || null,
          documents: [],
        }),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      setResult(await res.json());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const pct = result ? Math.round(result.rejection_probability * 100) : 0;
  const level = result?.risk_level?.toUpperCase() || 'LOW';
  const style = RISK_STYLE[level] || RISK_STYLE.LOW;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center space-x-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </button>
          <TrendingUp size={22} className="text-purple-600" />
          <h1 className="text-xl font-bold text-gray-800">Predict Rejection</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-5">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-bold text-gray-700 mb-4">Application Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: 'Full Name',     key: 'name',    type: 'text',   ph: 'Applicant name'         },
              { label: 'Age',           key: 'age',     type: 'number', ph: 'Age in years'            },
              { label: 'Aadhaar',       key: 'aadhaar', type: 'text',   ph: '12-digit Aadhaar'        },
              { label: 'Phone',         key: 'phone',   type: 'text',   ph: '10-digit phone'          },
              { label: 'Annual Income', key: 'income',  type: 'number', ph: 'Optional'                },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-sm font-medium text-gray-600 mb-1">{f.label}</label>
                <input type={f.type} value={form[f.key]} placeholder={f.ph}
                  onChange={e => set(f.key, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Service Type</label>
              <select value={form.service_type} onChange={e => set('service_type', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                <option value="">Select service</option>
                {SERVICES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-600 mb-1">Address</label>
              <textarea rows={2} value={form.address} placeholder="Complete address with PIN code"
                onChange={e => set('address', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
            </div>
          </div>

          <button onClick={handlePredict} disabled={loading}
            className="mt-5 w-full py-2.5 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2">
            {loading
              ? <><Loader size={16} className="animate-spin" /><span>Predicting…</span></>
              : <><TrendingUp size={16} /><span>Predict Rejection Risk</span></>}
          </button>
        </div>

        {error && (
          <div className="flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            <AlertCircle size={16} /><span>{error}</span>
          </div>
        )}

        {result && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-800">Prediction Result</h3>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${style.badge}`}>
                {style.label}
              </span>
            </div>

            {/* Gauge */}
            <div className="mb-5">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Rejection Probability</span>
                <span className={`font-bold ${style.badge.split(' ')[1]}`}>{pct}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div className={`h-4 rounded-full transition-all duration-700 ${style.bar}`}
                  style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-gray-500 text-xs">Prediction</p>
                <p className="font-semibold text-gray-800 mt-0.5 capitalize">{result.prediction}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-gray-500 text-xs">Confidence</p>
                <p className="font-semibold text-gray-800 mt-0.5">
                  {Math.round((result.confidence || 0) * 100)}%
                </p>
              </div>
            </div>

            {result.reason && (
              <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 text-sm text-yellow-800">
                💡 {result.reason}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
