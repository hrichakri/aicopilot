import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FileText, AlertTriangle, CheckCircle, Clock, TrendingUp, Bell, User, Settings, LayoutDashboard, FileCheck, List, Lightbulb, BarChart3, FileOutput, Bot, Sparkles, LogOut, ChevronDown } from 'lucide-react';
import AIAssistant from './AIAssistant';
import SmartErrorDetection from './SmartErrorDetection';
import RiskPredictionCard from './RiskPredictionCard';
import OperatorPerformance from './OperatorPerformance';
import RejectionHeatmap from './RejectionHeatmap';
import QuickAITools from './QuickAITools';
import AINotifications from './AINotifications';
import NotificationPanel from './NotificationPanel';

const Dashboard = ({ onLogout, operator }) => {
  const navigate = useNavigate();
  const [language, setLanguage] = useState('en');
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [activeView, setActiveView] = useState('overview');
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);
  const [analytics, setAnalytics] = useState(null);

  // Profile dropdown
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef(null);

  // Notifications
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'risk',     read: false, title: 'High Rejection Risk Detected',   description: 'APP-2024-1238 has 78% rejection probability. Review before submission.', time: '2 min ago'  },
    { id: 2, type: 'document', read: false, title: 'Missing Required Document',      description: 'Income certificate missing for APP-2024-1234.',                          time: '15 min ago' },
    { id: 3, type: 'info',     read: false, title: 'Eligibility Mismatch',           description: 'Applicant age 55 does not meet pension minimum age of 60.',              time: '1 hr ago'   },
    { id: 4, type: 'success',  read: true,  title: 'New Application Submitted',      description: 'APP-2024-1240 submitted successfully by operator.',                      time: '2 hr ago'   },
  ]);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const dismissNotification = (id) =>
    setNotifications(prev => prev.filter(n => n.id !== id));

  const dismissAllNotifications = () => setNotifications([]);

  const operatorName = operator || localStorage.getItem('csc_operator') || 'Operator';
  const operatorInitial = operatorName[0].toUpperCase();

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setStatsLoading(true);
        setStatsError(null);
        const [statsRes, analyticsRes] = await Promise.all([
          fetch('http://127.0.0.1:8000/api/dashboard-stats'),
          fetch('http://127.0.0.1:8000/api/dashboard-analytics'),
        ]);
        if (!statsRes.ok) throw new Error(`Server error: ${statsRes.status}`);
        const data = await statsRes.json();
        setStats(data);
        if (analyticsRes.ok) setAnalytics(await analyticsRes.json());
      } catch (err) {
        setStatsError(err.message);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchDashboardStats();
    const interval = setInterval(fetchDashboardStats, 30000); // refresh every 30 s
    return () => clearInterval(interval);
  }, []);

  const text = {
    en: {
      title: 'AI Co-Pilot for CSC',
      dashboard: 'Dashboard',
      newApp: 'New Application',
      appList: 'Applications List',
      aiSuggestions: 'AI Suggestions',
      riskAnalysis: 'Rejection Risk Analysis',
      reports: 'Reports',
      settings: 'Settings',
      totalToday: 'Total Applications Today',
      submitted: 'Applications Submitted',
      pending: 'Applications Pending',
      riskAlerts: 'Rejection Risk Alerts',
      rejectionReasons: 'Application Rejection Analytics',
      aiPanel: 'AI Suggestions',
      recentApps: 'Recent Applications',
      quickActions: 'Quick Actions',
      riskIndicator: 'Rejection Risk Indicator',
      appId: 'Application ID',
      citizenName: 'Citizen Name',
      serviceType: 'Service Type',
      status: 'Status',
      riskScore: 'Risk Score',
      newApplication: 'New Application',
      scanDocs: 'Scan Documents',
      aiValidate: 'AI Validate Form'
    },
    hi: {
      title: 'CSC के लिए AI सहायक',
      dashboard: 'डैशबोर्ड',
      newApp: 'नया आवेदन',
      appList: 'आवेदन सूची',
      aiSuggestions: 'AI सुझाव',
      riskAnalysis: 'अस्वीकृति जोखिम विश्लेषण',
      reports: 'रिपोर्ट',
      settings: 'सेटिंग्स',
      totalToday: 'आज कुल आवेदन',
      submitted: 'जमा किए गए आवेदन',
      pending: 'लंबित आवेदन',
      riskAlerts: 'अस्वीकृति जोखिम अलर्ट',
      rejectionReasons: 'आवेदन अस्वीकृति विश्लेषण',
      aiPanel: 'AI सुझाव',
      recentApps: 'हाल के आवेदन',
      quickActions: 'त्वरित कार्य',
      riskIndicator: 'अस्वीकृति जोखिम संकेतक',
      appId: 'आवेदन ID',
      citizenName: 'नागरिक का नाम',
      serviceType: 'सेवा प्रकार',
      status: 'स्थिति',
      riskScore: 'जोखिम स्कोर',
      newApplication: 'नया आवेदन',
      scanDocs: 'दस्तावेज़ स्कैन करें',
      aiValidate: 'AI फॉर्म सत्यापन'
    }
  };

  const t = text[language];

  // Derive display values from the `stats` API response
  const totalApplications = statsLoading ? '…' : statsError ? '—' : String(stats?.total_applications ?? 0);
  const submitted         = statsLoading ? '…' : statsError ? '—' : String(stats?.submitted         ?? 0);
  const pending           = statsLoading ? '…' : statsError ? '—' : String(stats?.pending           ?? 0);
  const highRisk          = statsLoading ? '…' : statsError ? '—' : String(stats?.high_risk         ?? 0);

  const statCards = [
    { title: t.totalToday, value: totalApplications, icon: FileText,      color: 'bg-blue-500',  change: '+12%', live: true  },
    { title: t.submitted,  value: submitted,         icon: CheckCircle,   color: 'bg-green-500', change: '+8%',  live: false },
    { title: t.pending,    value: pending,           icon: Clock,         color: 'bg-yellow-500',change: '+5%',  live: false },
    { title: t.riskAlerts, value: highRisk,          icon: AlertTriangle, color: 'bg-red-500',   change: '-3%',  live: true  },
  ];

  const barData = analytics?.by_service?.length
    ? analytics.by_service
        .map(s => ({ name: s.service, count: s.count }))
    : [
        { name: 'Wrong Data', count: 35 },
        { name: 'Missing Docs', count: 28 },
        { name: 'Eligibility', count: 22 },
        { name: 'Other', count: 15 }
      ];

  const dailyData = analytics?.daily?.length
    ? analytics.daily.map(d => ({ name: d.date.slice(5), count: d.count }))
    : [];

  const statusPieData = analytics
    ? [
        { name: 'Approved', value: analytics.approved, color: '#10b981' },
        { name: 'Pending',  value: analytics.pending,  color: '#f59e0b' },
        { name: 'Rejected', value: analytics.rejected, color: '#ef4444' },
      ].filter(d => d.value > 0)
    : [];

  const aiSuggestions = [
    { id: 1, type: 'error', message: 'Income certificate missing for APP-2024-1234', fix: 'Upload Document' },
    { id: 2, type: 'warning', message: 'Aadhaar number format incorrect in APP-2024-1235', fix: 'Correct Format' },
    { id: 3, type: 'error', message: 'Applicant age 55 - not eligible for pension (min 60)', fix: 'Review Eligibility' },
    { id: 4, type: 'warning', message: 'Address incomplete - missing PIN code', fix: 'Add PIN Code' }
  ];

  const recentApplications = [
    { id: 'APP-2024-1240', name: 'Rajesh Kumar', service: 'Old Age Pension', status: 'approved', risk: 15 },
    { id: 'APP-2024-1239', name: 'Priya Sharma', service: 'Ration Card', status: 'pending', risk: 45 },
    { id: 'APP-2024-1238', name: 'Amit Patel', service: 'Income Certificate', status: 'high-risk', risk: 78 },
    { id: 'APP-2024-1237', name: 'Sunita Devi', service: 'Caste Certificate', status: 'approved', risk: 12 },
    { id: 'APP-2024-1236', name: 'Vikram Singh', service: 'Driving License', status: 'pending', risk: 52 }
  ];

  const [activeMenu, setActiveMenu] = useState('dashboard');

  const MENU_ROUTES = {
    'dashboard':      '/dashboard',
    'new-app':        '/application',
    'app-list':       '/applications',
    'ai-suggestions': '/ai-suggestions',
    'risk-analysis':  '/risk-analysis',
    'reports':        '/reports',
    'settings':       '/settings',
  };

  const handleMenuClick = (menuId) => {
    setActiveMenu(menuId);
    navigate(MENU_ROUTES[menuId] || '/dashboard');
  };

  const menuItems = [
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
    { id: 'new-app', label: t.newApp, icon: FileCheck },
    { id: 'app-list', label: t.appList, icon: List },
    { id: 'ai-suggestions', label: t.aiSuggestions, icon: Lightbulb },
    { id: 'risk-analysis', label: t.riskAnalysis, icon: BarChart3 },
    { id: 'reports', label: t.reports, icon: FileOutput },
    { id: 'settings', label: t.settings, icon: Settings }
  ];

  const getRiskLevel = (score) => {
    if (score < 30) return { label: 'Low Risk', color: 'text-green-600', bg: 'bg-green-100' };
    if (score < 60) return { label: 'Medium Risk', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    return { label: 'High Risk', color: 'text-red-600', bg: 'bg-red-100' };
  };

  const getStatusColor = (status) => {
    if (status === 'approved') return 'bg-green-100 text-green-800';
    if (status === 'pending') return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const avgRisk = 42;
  const riskLevel = getRiskLevel(avgRisk);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* AI Notifications */}
      <AINotifications />
      
      {/* AI Assistant Panel */}
      <AIAssistant isOpen={showAIAssistant} onClose={() => setShowAIAssistant(false)} />
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold text-blue-600">{t.title}</h1>
        </div>
        <nav className="p-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleMenuClick(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
                  activeMenu === item.id
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon size={20} />
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Top Navbar */}
        <div className="bg-white shadow-sm border-b">
          <div className="flex items-center justify-between px-8 py-4">
            <div className="flex items-center space-x-4">
              <h2 className="text-2xl font-bold text-gray-800">{t.dashboard}</h2>
              <div className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                <Sparkles size={14} />
                <span>AI Powered</span>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <button 
                onClick={() => setShowAIAssistant(!showAIAssistant)}
                className="flex items-center space-x-2 bg-blue-50 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <Bot size={20} />
                <span className="text-sm font-medium">AI Assistant</span>
              </button>
              {/* Bell / Notifications */}
              <NotificationPanel
                notifications={notifications}
                onDismiss={dismissNotification}
                onDismissAll={dismissAllNotifications}
                isOpen={showNotifications}
                onToggle={() => setShowNotifications(v => !v)}
              />

              {/* Language toggle */}
              <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 rounded text-sm font-medium ${
                    language === 'en' ? 'bg-white shadow-sm' : 'text-gray-600'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('hi')}
                  className={`px-3 py-1 rounded text-sm font-medium ${
                    language === 'hi' ? 'bg-white shadow-sm' : 'text-gray-600'
                  }`}
                >
                  हिं
                </button>
              </div>

              {/* Profile dropdown */}
              <div className="relative pl-4 border-l" ref={profileRef}>
                <button
                  onClick={() => setShowProfileMenu(v => !v)}
                  className="flex items-center space-x-2 hover:bg-gray-100 rounded-lg px-2 py-1.5 transition-colors"
                >
                  <div className="w-9 h-9 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {operatorInitial}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-gray-800 leading-tight">{operatorName}</p>
                    <p className="text-xs text-gray-500">CSC-12345</p>
                  </div>
                  <ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ${showProfileMenu ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown */}
                {showProfileMenu && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50 animate-fade-in">
                    {[
                      { label: 'My Profile',     icon: User,     action: () => navigate('/settings') },
                      { label: 'Settings',       icon: Settings, action: () => navigate('/settings') },
                      { label: 'Notifications',  icon: Bell,     action: () => { setShowProfileMenu(false); setShowNotifications(true); } },
                    ].map(item => (
                      <button
                        key={item.label}
                        onClick={() => { item.action(); setShowProfileMenu(false); }}
                        className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <item.icon size={16} className="text-gray-400" />
                        <span>{item.label}</span>
                      </button>
                    ))}
                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button
                        onClick={() => { setShowProfileMenu(false); onLogout && onLogout(); }}
                        className="w-full flex items-center space-x-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={16} />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Content */}
        <div className="p-8">
          {/* View Toggle */}
          <div className="mb-6 flex items-center space-x-3 bg-white rounded-lg p-1 shadow-sm inline-flex">
            <button
              onClick={() => setActiveView('overview')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === 'overview' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveView('ai-tools')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === 'ai-tools' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              AI Tools
            </button>
            <button
              onClick={() => setActiveView('analytics')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === 'analytics' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Analytics
            </button>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats === null && !statsLoading && (
              <div className="lg:col-span-4 flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
                <AlertTriangle size={16} />
                <span>Could not load live stats: {statsError}. Showing fallback data.</span>
              </div>
            )}
            {statCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`${stat.color} p-3 rounded-lg`}>
                      <Icon size={24} className="text-white" />
                    </div>
                    <div className="flex items-center space-x-2">
                      {stat.live && !statsError && (
                        <span className="flex items-center space-x-1">
                          <span className={`w-2 h-2 rounded-full ${
                            statsLoading ? 'bg-gray-400 animate-pulse' : 'bg-green-500 animate-pulse'
                          }`}></span>
                          <span className="text-xs text-gray-400">live</span>
                        </span>
                      )}
                      <span className="text-sm font-medium text-green-600">{stat.change}</span>
                    </div>
                  </div>
                  {statsLoading ? (
                    <div className="animate-pulse">
                      <div className="h-9 w-16 bg-gray-200 rounded mb-2"></div>
                      <div className="h-4 w-32 bg-gray-100 rounded"></div>
                    </div>
                  ) : (
                    <>
                      <h3 className="text-3xl font-bold text-gray-800 mb-1">{stat.value}</h3>
                      <p className="text-sm text-gray-600">{stat.title}</p>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {activeView === 'overview' && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Rejection Analytics Chart */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-6">{t.rejectionReasons}</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Risk Indicator */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-6">{t.riskIndicator}</h3>
              <div className="flex flex-col items-center justify-center py-8">
                <div className="relative w-48 h-48">
                  <svg className="transform -rotate-90 w-48 h-48">
                    <circle
                      cx="96"
                      cy="96"
                      r="80"
                      stroke="#e5e7eb"
                      strokeWidth="16"
                      fill="none"
                    />
                    <circle
                      cx="96"
                      cy="96"
                      r="80"
                      stroke={avgRisk < 30 ? '#10b981' : avgRisk < 60 ? '#f59e0b' : '#ef4444'}
                      strokeWidth="16"
                      fill="none"
                      strokeDasharray={`${avgRisk * 5.03} 502.4`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold text-gray-800">{avgRisk}%</span>
                    <span className={`text-sm font-medium ${riskLevel.color}`}>{riskLevel.label}</span>
                  </div>
                </div>
                <div className="mt-6 w-full space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Low (0-30%)</span>
                    <span className="text-green-600 font-medium">✓</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Medium (30-60%)</span>
                    <span className="text-yellow-600 font-medium">●</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">High (60-100%)</span>
                    <span className="text-red-600 font-medium">!</span>
                  </div>
                </div>
              </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* AI Suggestions Panel */}
            <div className="lg:col-span-1 bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-4">{t.aiPanel}</h3>
              <div className="space-y-3">
                {aiSuggestions.map((suggestion) => (
                  <div
                    key={suggestion.id}
                    className={`p-4 rounded-lg border-l-4 ${
                      suggestion.type === 'error'
                        ? 'bg-red-50 border-red-500'
                        : 'bg-yellow-50 border-yellow-500'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <AlertTriangle
                        size={20}
                        className={suggestion.type === 'error' ? 'text-red-500' : 'text-yellow-500'}
                      />
                      <div className="flex-1">
                        <p className="text-sm text-gray-800 mb-2">{suggestion.message}</p>
                        <button className="text-xs font-medium text-blue-600 hover:text-blue-700">
                          {suggestion.fix} →
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

                {/* Quick Actions - Replaced with Risk Prediction */}
                <div className="lg:col-span-2">
                  <RiskPredictionCard />
                </div>
              </div>

              {/* Recent Applications Table */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

            <div className="p-6 border-b">
              <h3 className="text-lg font-bold text-gray-800">{t.recentApps}</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t.appId}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t.citizenName}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t.serviceType}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t.status}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {t.riskScore}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recentApplications.map((app) => {
                    const risk = getRiskLevel(app.risk);
                    return (
                      <tr key={app.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {app.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {app.name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {app.service}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                              app.status
                            )}`}
                          >
                            {app.status === 'approved' ? 'Approved' : app.status === 'pending' ? 'Pending' : 'High Risk'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <div className="flex-1 bg-gray-200 rounded-full h-2 w-20">
                              <div
                                className={`h-2 rounded-full ${
                                  app.risk < 30 ? 'bg-green-500' : app.risk < 60 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                                style={{ width: `${app.risk}%` }}
                              ></div>
                            </div>
                            <span className={`text-sm font-medium ${risk.color}`}>{app.risk}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
            </>
          )}

          {activeView === 'ai-tools' && (
            <>
              {/* Quick AI Tools */}
              <div className="mb-8">
                <QuickAITools />
              </div>

              {/* Smart Error Detection */}
              <div className="mb-8">
                <SmartErrorDetection />
              </div>

              {/* Rejection Heatmap */}
              <div className="mb-8">
                <RejectionHeatmap />
              </div>
            </>
          )}

          {activeView === 'analytics' && (
            <>
              {/* Live Analytics Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                {[
                  { label: 'Total',    value: analytics?.total,     color: 'bg-blue-500'   },
                  { label: 'Pending',  value: analytics?.pending,   color: 'bg-yellow-500' },
                  { label: 'Approved', value: analytics?.approved,  color: 'bg-green-500'  },
                  { label: 'Rejected', value: analytics?.rejected,  color: 'bg-red-500'    },
                  { label: 'High Risk',value: analytics?.high_risk, color: 'bg-purple-500' },
                ].map(card => (
                  <div key={card.label} className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
                    <div className={`${card.color} w-8 h-8 rounded-lg mb-3 flex items-center justify-center`}>
                      <span className="text-white text-xs font-bold">{card.label[0]}</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-800">
                      {statsLoading ? '…' : (card.value ?? 0)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{card.label}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* By Service Type */}
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <h3 className="text-base font-bold text-gray-800 mb-4">Applications by Service Type</h3>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={barData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis type="number" />
                      <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#3b82f6" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Status Pie */}
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                  <h3 className="text-base font-bold text-gray-800 mb-4">Application Status Breakdown</h3>
                  {statusPieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={260}>
                      <PieChart>
                        <Pie data={statusPieData} dataKey="value" nameKey="name"
                          cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) =>
                            `${name} ${(percent * 100).toFixed(0)}%`}>
                          {statusPieData.map((entry, i) => (
                            <Cell key={i} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-48 text-gray-400 text-sm">
                      No data yet
                    </div>
                  )}
                </div>
              </div>

              {/* Daily Trend */}
              {dailyData.length > 0 && (
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 mb-6">
                  <h3 className="text-base font-bold text-gray-800 mb-4">Daily Application Trend</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={dailyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Operator Performance + Heatmap */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <RejectionHeatmap />
                <RiskPredictionCard />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
