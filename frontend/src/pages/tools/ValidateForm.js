import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckSquare, AlertCircle, CheckCircle, Loader } from 'lucide-react';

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

export default function ValidateForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', age: '', aadhaar: '', phone: '', address: '', service_type: '', income: '',
  });
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleValidate = async () => {
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await fetch(`${API}/api/validate-application`, {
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

  const Field = ({ label, name, type = 'text', placeholder, span2 = false }) => (
    <div className={span2 ? 'md:col-span-2' : ''}>
      <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
      {name === 'address' ? (
        <textarea rows={2} value={form[name]} placeholder={placeholder}
          onChange={e => set(name, e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
      ) : (
        <input type={type} value={form[name]} placeholder={placeholder}
          onChange={e => set(name, e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center space-x-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </button>
          <CheckSquare size={22} className="text-green-600" />
          <h1 className="text-xl font-bold text-gray-800">Validate Form</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-5">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-bold text-gray-700 mb-4">Enter Application Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Full Name"     name="name"    placeholder="Applicant full name" />
            <Field label="Age"           name="age"     type="number" placeholder="Age in years" />
            <Field label="Aadhaar"       name="aadhaar" placeholder="12-digit Aadhaar number" />
            <Field label="Phone"         name="phone"   placeholder="10-digit mobile number" />
            <Field label="Annual Income" name="income"  type="number" placeholder="Optional" />
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Service Type</label>
              <select value={form.service_type} onChange={e => set('service_type', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                <option value="">Select service</option>
                {SERVICES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <Field label="Address" name="address" placeholder="Complete address with PIN code" span2 />
          </div>

          <button onClick={handleValidate} disabled={loading}
            className="mt-5 w-full py-2.5 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center justify-center space-x-2">
            {loading
              ? <><Loader size={16} className="animate-spin" /><span>Validating…</span></>
              : <><CheckSquare size={16} /><span>Validate Now</span></>}
          </button>
        </div>

        {error && (
          <div className="flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            <AlertCircle size={16} /><span>{error}</span>
          </div>
        )}

        {result && (
          <div className={`bg-white rounded-xl shadow-sm border-2 p-6 ${result.is_valid ? 'border-green-400' : 'border-red-400'}`}>
            <div className="flex items-center space-x-2 mb-4">
              {result.is_valid
                ? <CheckCircle size={22} className="text-green-600" />
                : <AlertCircle size={22} className="text-red-600" />}
              <h3 className="font-bold text-gray-800">
                {result.is_valid ? '✅ Form is Valid' : '❌ Validation Failed'}
              </h3>
              <span className={`ml-auto text-xs font-semibold px-3 py-1 rounded-full ${
                result.risk_score < 30 ? 'bg-green-100 text-green-700' :
                result.risk_score < 60 ? 'bg-yellow-100 text-yellow-700' :
                                         'bg-red-100 text-red-700'}`}>
                Risk: {result.risk_score}%
              </span>
            </div>
            {result.errors?.length > 0 && (
              <div className="mb-3">
                <p className="text-sm font-semibold text-red-600 mb-2">Errors</p>
                <ul className="space-y-1">
                  {result.errors.map((e, i) => (
                    <li key={i} className="text-sm text-red-700 bg-red-50 px-3 py-1.5 rounded-lg flex items-center space-x-2">
                      <AlertCircle size={13} className="flex-shrink-0" /><span>{e}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {result.suggestions?.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-blue-600 mb-2">Suggestions</p>
                <ul className="space-y-1">
                  {result.suggestions.map((s, i) => (
                    <li key={i} className="text-sm text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg">💡 {s}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
