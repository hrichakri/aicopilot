import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileOutput, Download } from 'lucide-react';

const reportRows = [
  { month: 'January 2024',  total: 210, approved: 160, rejected: 30, pending: 20, rate: '76%' },
  { month: 'February 2024', total: 185, approved: 140, rejected: 25, pending: 20, rate: '76%' },
  { month: 'March 2024',    total: 230, approved: 180, rejected: 28, pending: 22, rate: '78%' },
  { month: 'April 2024',    total: 198, approved: 155, rejected: 22, pending: 21, rate: '78%' },
  { month: 'May 2024',      total: 245, approved: 200, rejected: 25, pending: 20, rate: '82%' },
];

export default function Reports() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button onClick={() => navigate('/dashboard')} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <ArrowLeft size={20} />
            </button>
            <FileOutput size={24} className="text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-800">Reports</h1>
          </div>
          <button
            onClick={() => window.print()}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
            <Download size={16} />
            <span>Export / Print</span>
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {/* Summary cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Applications', value: '1,068', color: 'bg-blue-500'   },
            { label: 'Approved',           value: '835',   color: 'bg-green-500'  },
            { label: 'Rejected',           value: '130',   color: 'bg-red-500'    },
            { label: 'Avg Approval Rate',  value: '78%',   color: 'bg-purple-500' },
          ].map(c => (
            <div key={c.label} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className={`${c.color} w-8 h-8 rounded-lg mb-3`} />
              <p className="text-2xl font-bold text-gray-800">{c.value}</p>
              <p className="text-xs text-gray-500 mt-1">{c.label}</p>
            </div>
          ))}
        </div>

        {/* Monthly table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h2 className="text-base font-bold text-gray-700">Monthly Summary</h2>
          </div>
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                {['Month', 'Total', 'Approved', 'Rejected', 'Pending', 'Approval Rate'].map(col => (
                  <th key={col} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reportRows.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-800">{row.month}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{row.total}</td>
                  <td className="px-6 py-4 text-sm text-green-600 font-medium">{row.approved}</td>
                  <td className="px-6 py-4 text-sm text-red-600 font-medium">{row.rejected}</td>
                  <td className="px-6 py-4 text-sm text-yellow-600 font-medium">{row.pending}</td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-semibold bg-green-100 text-green-700 px-2.5 py-1 rounded-full">{row.rate}</span>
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
