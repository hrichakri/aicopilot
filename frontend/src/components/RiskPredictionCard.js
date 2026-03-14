import React from 'react';
import { AlertTriangle, TrendingUp, Shield, XCircle } from 'lucide-react';

const RiskPredictionCard = ({ riskScore = 72, reasons = [] }) => {
  const getRiskLevel = (score) => {
    if (score < 30) return { 
      level: 'LOW', 
      color: 'green', 
      bgColor: 'bg-green-50', 
      borderColor: 'border-green-500',
      textColor: 'text-green-700',
      icon: Shield
    };
    if (score < 60) return { 
      level: 'MEDIUM', 
      color: 'yellow', 
      bgColor: 'bg-yellow-50', 
      borderColor: 'border-yellow-500',
      textColor: 'text-yellow-700',
      icon: AlertTriangle
    };
    return { 
      level: 'HIGH', 
      color: 'red', 
      bgColor: 'bg-red-50', 
      borderColor: 'border-red-500',
      textColor: 'text-red-700',
      icon: XCircle
    };
  };

  const defaultReasons = [
    { text: 'Missing income certificate', severity: 'high' },
    { text: 'Age eligibility mismatch (55 years, required 60+)', severity: 'high' },
    { text: 'Incomplete address details', severity: 'medium' },
    { text: 'Phone number not verified', severity: 'low' }
  ];

  const displayReasons = reasons.length > 0 ? reasons : defaultReasons;
  const risk = getRiskLevel(riskScore);
  const RiskIcon = risk.icon;

  return (
    <div className={`${risk.bgColor} rounded-xl shadow-lg p-6 border-2 ${risk.borderColor}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-800">Application Risk Prediction</h3>
        <RiskIcon size={24} className={risk.textColor} />
      </div>

      {/* Risk Score Display */}
      <div className="text-center mb-6">
        <div className="relative inline-block">
          <svg className="transform -rotate-90 w-32 h-32">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="#e5e7eb"
              strokeWidth="12"
              fill="none"
            />
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke={risk.color === 'green' ? '#10b981' : risk.color === 'yellow' ? '#f59e0b' : '#ef4444'}
              strokeWidth="12"
              fill="none"
              strokeDasharray={`${riskScore * 3.51} 351.68`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-gray-800">{riskScore}%</span>
            <span className={`text-xs font-semibold ${risk.textColor}`}>{risk.level} RISK</span>
          </div>
        </div>
      </div>

      {/* Risk Level Badge */}
      <div className={`text-center mb-4 py-2 px-4 rounded-lg ${
        risk.color === 'green' ? 'bg-green-100' : 
        risk.color === 'yellow' ? 'bg-yellow-100' : 'bg-red-100'
      }`}>
        <span className={`font-bold ${risk.textColor}`}>
          {risk.level === 'LOW' && '✓ Low Rejection Risk'}
          {risk.level === 'MEDIUM' && '⚠ Medium Rejection Risk'}
          {risk.level === 'HIGH' && '✕ High Rejection Risk'}
        </span>
      </div>

      {/* Reasons */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Risk Factors:</h4>
        {displayReasons.map((reason, idx) => (
          <div key={idx} className="flex items-start space-x-2 bg-white p-3 rounded-lg border border-gray-200">
            <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
              reason.severity === 'high' ? 'bg-red-500' :
              reason.severity === 'medium' ? 'bg-yellow-500' : 'bg-blue-500'
            }`}></div>
            <p className="text-sm text-gray-700 flex-1">{reason.text}</p>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button className="bg-blue-600 text-white py-2.5 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm">
          Fix Issues
        </button>
        <button className="bg-white text-gray-700 py-2.5 px-4 rounded-lg font-medium hover:bg-gray-50 transition-colors border border-gray-300 text-sm">
          View Details
        </button>
      </div>

      {/* Confidence Score */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs text-gray-600">
          <span>AI Confidence:</span>
          <span className="font-semibold">94%</span>
        </div>
        <div className="mt-2 bg-gray-200 rounded-full h-1.5">
          <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: '94%' }}></div>
        </div>
      </div>
    </div>
  );
};

export default RiskPredictionCard;
