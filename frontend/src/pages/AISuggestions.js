import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lightbulb, AlertTriangle, CheckCircle } from 'lucide-react';

const suggestions = [
  { id: 1, type: 'error',   app: 'APP-2024-1234', message: 'Income certificate missing',              fix: 'Upload the income certificate document' },
  { id: 2, type: 'warning', app: 'APP-2024-1235', message: 'Aadhaar number format incorrect',         fix: 'Aadhaar must be exactly 12 digits' },
  { id: 3, type: 'error',   app: 'APP-2024-1236', message: 'Applicant age 55 — not eligible for pension (min 60)', fix: 'Verify applicant age or change service type' },
  { id: 4, type: 'warning', app: 'APP-2024-1237', message: 'Address incomplete — missing PIN code',   fix: 'Add complete address with PIN code' },
  { id: 5, type: 'error',   app: 'APP-2024-1238', message: 'Phone number has only 9 digits',          fix: 'Enter a valid 10-digit mobile number' },
];

export default function AISuggestions() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center space-x-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
            <ArrowLeft size={20} />
          </button>
          <Lightbulb size={24} className="text-yellow-500" />
          <h1 className="text-2xl font-bold text-gray-800">AI Suggestions</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-4">
        {suggestions.map(s => (
          <div key={s.id} className={`bg-white rounded-xl border-l-4 shadow-sm p-5 flex items-start space-x-4 ${
            s.type === 'error' ? 'border-red-500' : 'border-yellow-400'
          }`}>
            {s.type === 'error'
              ? <AlertTriangle size={22} className="text-red-500 flex-shrink-0 mt-0.5" />
              : <AlertTriangle size={22} className="text-yellow-500 flex-shrink-0 mt-0.5" />}
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-xs font-mono font-semibold text-blue-600">{s.app}</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  s.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                }`}>{s.type}</span>
              </div>
              <p className="text-sm font-medium text-gray-800">{s.message}</p>
              <div className="flex items-center space-x-1 mt-2 text-xs text-green-700">
                <CheckCircle size={13} />
                <span>{s.fix}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
