import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Scan, CheckSquare, TrendingUp, Sparkles, FileSearch, Zap, Brain, Upload } from 'lucide-react';

const QuickAITools = () => {
  const navigate = useNavigate();

  const tools = [
    {
      id: 'scan',       title: 'Scan Documents',   description: 'AI-powered document scanning',
      icon: Scan,       route: '/scan-documents',
      bgColor: 'bg-blue-50',    hoverColor: 'hover:bg-blue-100',
      iconColor: 'text-blue-600',   borderColor: 'border-blue-200',
    },
    {
      id: 'validate',   title: 'Validate Form',    description: 'Real-time form validation',
      icon: CheckSquare, route: '/validate-form',
      bgColor: 'bg-green-50',   hoverColor: 'hover:bg-green-100',
      iconColor: 'text-green-600',  borderColor: 'border-green-200',
    },
    {
      id: 'predict',    title: 'Predict Rejection', description: 'AI rejection risk analysis',
      icon: TrendingUp, route: '/predict-rejection',
      bgColor: 'bg-purple-50',  hoverColor: 'hover:bg-purple-100',
      iconColor: 'text-purple-600', borderColor: 'border-purple-200',
    },
    {
      id: 'autofill',   title: 'Auto Fill Details', description: 'Smart form auto-completion',
      icon: Sparkles,   route: '/auto-fill',
      bgColor: 'bg-yellow-50',  hoverColor: 'hover:bg-yellow-100',
      iconColor: 'text-yellow-600', borderColor: 'border-yellow-200',
    },
    {
      id: 'verify',     title: 'Verify Documents',  description: 'Document checklist check',
      icon: FileSearch, route: '/verify-documents',
      bgColor: 'bg-indigo-50',  hoverColor: 'hover:bg-indigo-100',
      iconColor: 'text-indigo-600', borderColor: 'border-indigo-200',
    },
    {
      id: 'quick-check', title: 'Quick Check',      description: 'Instant eligibility check',
      icon: Zap,        route: '/quick-check',
      bgColor: 'bg-orange-50',  hoverColor: 'hover:bg-orange-100',
      iconColor: 'text-orange-600', borderColor: 'border-orange-200',
    },
    {
      id: 'ai-suggest', title: 'AI Suggestions',    description: 'Get smart recommendations',
      icon: Brain,      route: '/ai-suggestions-tool',
      bgColor: 'bg-pink-50',    hoverColor: 'hover:bg-pink-100',
      iconColor: 'text-pink-600',   borderColor: 'border-pink-200',
    },
    {
      id: 'bulk-upload', title: 'Bulk Upload',      description: 'Upload multiple documents',
      icon: Upload,     route: '/bulk-upload',
      bgColor: 'bg-teal-50',    hoverColor: 'hover:bg-teal-100',
      iconColor: 'text-teal-600',   borderColor: 'border-teal-200',
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-800">Quick AI Tools</h3>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-gray-600">AI Ready</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              onClick={() => navigate(tool.route)}
              className={`${tool.bgColor} ${tool.hoverColor} border ${tool.borderColor} rounded-xl p-4 transition-all duration-200 transform hover:scale-105 hover:shadow-md cursor-pointer`}
            >
              <div className="flex flex-col items-center text-center space-y-3">
                <div className={`${tool.bgColor} p-3 rounded-lg`}>
                  <Icon size={28} className={tool.iconColor} />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-800">{tool.title}</h4>
                  <p className="text-xs text-gray-500 mt-1">{tool.description}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Usage Stats */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Today's AI Tool Usage</h4>
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">124</p>
            <p className="text-xs text-gray-600">Scans</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">87</p>
            <p className="text-xs text-gray-600">Validations</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">65</p>
            <p className="text-xs text-gray-600">Predictions</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-600">43</p>
            <p className="text-xs text-gray-600">Auto-fills</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickAITools;
