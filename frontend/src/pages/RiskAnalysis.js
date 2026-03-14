import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const riskData = [
  { service: 'Pension',            risk: 72, count: 18 },
  { service: 'Ration Card',        risk: 45, count: 32 },
  { service: 'Driving License',    risk: 38, count: 25 },
  { service: 'Income Certificate', risk: 55, count: 20 },
  { service: 'Caste Certificate',  risk: 30, count: 15 },
  { service: 'Birth Certificate',  risk: 22, count: 10 },
];

const color = (risk) => risk >= 60 ? '#ef4444' : risk >= 30 ? '#f59e0b' : '#10b981';
const label = (risk) => risk >= 60 ? 'High' : risk >= 30 ? 'Medium' : 'Low';

export default function RiskAnalysis() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center space-x-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
            <ArrowLeft size={20} />
          </button>
          <BarChart3 size={24} className="text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-800">Rejection Risk Analysis</h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-bold text-gray-700 mb-4">Average Risk Score by Service Type</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={riskData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="service" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} unit="%" />
              <Tooltip formatter={(v) => `${v}%`} />
              <Bar dataKey="risk" radius={[6, 6, 0, 0]}>
                {riskData.map((entry, i) => (
                  <Cell key={i} fill={color(entry.risk)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {['Service Type', 'Applications', 'Avg Risk Score', 'Risk Level'].map(col => (
                  <th key={col} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {riskData.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-800">{row.service}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{row.count}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div className="h-2 rounded-full" style={{ width: `${row.risk}%`, backgroundColor: color(row.risk) }} />
                      </div>
                      <span className="text-sm font-semibold" style={{ color: color(row.risk) }}>{row.risk}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
                      style={{ backgroundColor: color(row.risk) + '20', color: color(row.risk) }}>
                      {label(row.risk)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
