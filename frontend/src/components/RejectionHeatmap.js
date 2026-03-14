import React from 'react';
import { AlertTriangle } from 'lucide-react';

const RejectionHeatmap = () => {
  const heatmapData = [
    { field: 'Aadhaar Number', rejections: 45, percentage: 90, color: 'bg-red-500' },
    { field: 'Income Certificate', rejections: 38, percentage: 76, color: 'bg-red-400' },
    { field: 'Age Verification', rejections: 32, percentage: 64, color: 'bg-orange-500' },
    { field: 'Address Proof', rejections: 28, percentage: 56, color: 'bg-orange-400' },
    { field: 'Phone Number', rejections: 22, percentage: 44, color: 'bg-yellow-500' },
    { field: 'Bank Details', rejections: 18, percentage: 36, color: 'bg-yellow-400' },
    { field: 'Photo Upload', rejections: 15, percentage: 30, color: 'bg-green-400' },
    { field: 'Signature', rejections: 12, percentage: 24, color: 'bg-green-500' }
  ];

  const getIntensityColor = (percentage) => {
    if (percentage >= 80) return 'bg-red-600';
    if (percentage >= 60) return 'bg-red-400';
    if (percentage >= 40) return 'bg-orange-400';
    if (percentage >= 20) return 'bg-yellow-400';
    return 'bg-green-400';
  };

  const getSeverityLabel = (percentage) => {
    if (percentage >= 80) return { text: 'Critical', color: 'text-red-700', bg: 'bg-red-100' };
    if (percentage >= 60) return { text: 'High', color: 'text-orange-700', bg: 'bg-orange-100' };
    if (percentage >= 40) return { text: 'Medium', color: 'text-yellow-700', bg: 'bg-yellow-100' };
    return { text: 'Low', color: 'text-green-700', bg: 'bg-green-100' };
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-800">Rejection Reasons Heatmap</h3>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <AlertTriangle size={16} className="text-red-500" />
          <span>High Risk Fields</span>
        </div>
      </div>

      {/* Heatmap Visualization */}
      <div className="space-y-4">
        {heatmapData.map((item, idx) => {
          const severity = getSeverityLabel(item.percentage);
          return (
            <div key={idx} className="group">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3 flex-1">
                  <span className="text-sm font-medium text-gray-700 w-40">{item.field}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-8 relative overflow-hidden">
                    <div
                      className={`${getIntensityColor(item.percentage)} h-full rounded-full transition-all duration-500 flex items-center justify-end pr-3`}
                      style={{ width: `${item.percentage}%` }}
                    >
                      <span className="text-xs font-bold text-white">{item.rejections}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 ml-4">
                  <span className="text-sm font-bold text-gray-800 w-12 text-right">{item.percentage}%</span>
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${severity.bg} ${severity.color}`}>
                    {severity.text}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h4 className="text-xs font-semibold text-gray-600 mb-3">Severity Levels</h4>
        <div className="grid grid-cols-4 gap-3">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-600 rounded"></div>
            <span className="text-xs text-gray-600">Critical (80%+)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-orange-400 rounded"></div>
            <span className="text-xs text-gray-600">High (60-79%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-400 rounded"></div>
            <span className="text-xs text-gray-600">Medium (40-59%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-400 rounded"></div>
            <span className="text-xs text-gray-600">Low (0-39%)</span>
          </div>
        </div>
      </div>

      {/* Quick Insights */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h4 className="text-sm font-semibold text-blue-800 mb-2">💡 AI Insights</h4>
        <ul className="space-y-1 text-xs text-gray-700">
          <li>• Aadhaar validation errors are the top cause of rejections</li>
          <li>• Focus on document verification to reduce rejection by 40%</li>
          <li>• Age verification issues increased by 15% this week</li>
        </ul>
      </div>
    </div>
  );
};

export default RejectionHeatmap;
