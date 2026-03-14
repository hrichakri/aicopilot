import React from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Clock, AlertCircle } from 'lucide-react';

const OperatorPerformance = () => {
  const dailyData = [
    { time: '9 AM', processed: 8 },
    { time: '10 AM', processed: 15 },
    { time: '11 AM', processed: 22 },
    { time: '12 PM', processed: 28 },
    { time: '1 PM', processed: 32 },
    { time: '2 PM', processed: 45 },
    { time: '3 PM', processed: 58 },
    { time: '4 PM', processed: 71 },
    { time: '5 PM', processed: 87 }
  ];

  const errorData = [
    { error: 'Aadhaar Format', count: 24 },
    { error: 'Missing Docs', count: 18 },
    { error: 'Age Mismatch', count: 15 },
    { error: 'Address Error', count: 12 },
    { error: 'Phone Invalid', count: 8 }
  ];

  const rejectionRate = [
    { name: 'Approved', value: 73, color: '#10b981' },
    { name: 'Rejected', value: 27, color: '#ef4444' }
  ];

  const metrics = [
    { 
      label: 'Applications Today', 
      value: '87', 
      change: '+12%', 
      trend: 'up',
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    { 
      label: 'Rejection Rate', 
      value: '27%', 
      change: '-5%', 
      trend: 'down',
      icon: TrendingDown,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    { 
      label: 'Avg Processing Time', 
      value: '4.2 min', 
      change: '-0.8 min', 
      trend: 'down',
      icon: Clock,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    { 
      label: 'Common Errors', 
      value: '77', 
      change: '+3', 
      trend: 'up',
      icon: AlertCircle,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-6">Operator Performance Analytics</h3>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {metrics.map((metric, idx) => {
            const Icon = metric.icon;
            return (
              <div key={idx} className={`${metric.bgColor} rounded-lg p-4`}>
                <div className="flex items-center justify-between mb-2">
                  <Icon size={20} className={metric.color} />
                  <span className={`text-xs font-semibold ${
                    metric.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {metric.change}
                  </span>
                </div>
                <p className="text-2xl font-bold text-gray-800">{metric.value}</p>
                <p className="text-xs text-gray-600 mt-1">{metric.label}</p>
              </div>
            );
          })}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Applications Processed Today */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-4">Applications Processed Today</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line type="monotone" dataKey="processed" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Rejection Rate Pie */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-4">Approval vs Rejection Rate</h4>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={rejectionRate}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {rejectionRate.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Most Common Errors */}
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-gray-700 mb-4">Most Common Errors</h4>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={errorData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="error" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#f59e0b" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default OperatorPerformance;
