import React, { useState } from 'react';
import axios from 'axios';
import { Shield, User, Lock, AlertCircle, Sparkles } from 'lucide-react';

const translations = {
  en: {
    title: 'AI Co-Pilot for CSC',
    subtitle: 'Sign in to your operator account',
    username: 'Username',
    password: 'Password',
    login: 'Sign In',
    loggingIn: 'Signing in...',
    demo: 'Demo: operator / demo123',
    invalidCreds: 'Invalid username or password.',
    networkError: 'Cannot reach server. Please check backend is running.',
  },
  hi: {
    title: 'CSC के लिए AI सह-पायलट',
    subtitle: 'अपने ऑपरेटर खाते में लॉगिन करें',
    username: 'उपयोगकर्ता नाम',
    password: 'पासवर्ड',
    login: 'लॉगिन करें',
    loggingIn: 'लॉगिन हो रहा है...',
    demo: 'डेमो: operator / demo123',
    invalidCreds: 'गलत उपयोगकर्ता नाम या पासवर्ड।',
    networkError: 'सर्वर से कनेक्ट नहीं हो सका।',
  },
};

function Login({ onLogin }) {
  const [language, setLanguage] = useState('en');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const t = translations[language];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:8000/api/login', { username, password });
      if (res.data.success) {
        onLogin(res.data.operator);
      }
    } catch (err) {
      if (err.code === 'ERR_NETWORK') {
        // Demo fallback — allow login when backend is offline
        if (username === 'operator' && password === 'demo123') {
          onLogin(username);
          return;
        }
        setError(t.networkError);
      } else {
        setError(t.invalidCreds);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Language toggle */}
        <div className="flex justify-end mb-4">
          <button
            onClick={() => setLanguage(l => l === 'en' ? 'hi' : 'en')}
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 shadow-sm transition-colors"
          >
            {language === 'en' ? 'हिंदी' : 'English'}
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          {/* Logo / Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4 shadow-lg">
              <Shield size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">{t.title}</h1>
            <p className="text-gray-500 text-sm mt-1">{t.subtitle}</p>
            <div className="inline-flex items-center space-x-1 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-1 rounded-full text-xs font-semibold mt-3">
              <Sparkles size={12} />
              <span>AI Powered</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t.username}
              </label>
              <div className="relative">
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  placeholder="operator"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t.password}
              </label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
                <AlertCircle size={16} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg font-semibold text-white transition-all flex items-center justify-center space-x-2 ${
                loading
                  ? 'bg-blue-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg'
              }`}
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{t.loggingIn}</span>
                </>
              ) : (
                <span>{t.login}</span>
              )}
            </button>
          </form>

          {/* Demo hint */}
          <div className="mt-6 p-3 bg-gray-50 rounded-lg text-center text-xs text-gray-500 border border-gray-100">
            💡 {t.demo}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
