import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Settings as SettingsIcon, User, Bell, Globe, Shield, Moon, Sun } from 'lucide-react';

const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};

const Toggle = ({ value, onChange }) => (
  <button
    onClick={() => onChange(!value)}
    className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${value ? 'bg-blue-600' : 'bg-gray-300'}`}
  >
    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${value ? 'translate-x-5' : ''}`} />
  </button>
);

export default function Settings() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(() => load('csc_profile', {
    name: 'CSC Operator', cscId: 'CSC-12345', email: '', phone: ''
  }));
  const [notifications, setNotifications] = useState(() => load('csc_notifications', true));
  const [offlineMode, setOfflineMode]     = useState(() => load('csc_offline', false));
  const [language, setLanguage]           = useState(() => load('csc_language', 'en'));
  const [theme, setTheme]                 = useState(() => load('csc_theme', 'light'));
  const [saved, setSaved]                 = useState(false);

  const handleSave = () => {
    localStorage.setItem('csc_profile',       JSON.stringify(profile));
    localStorage.setItem('csc_notifications', JSON.stringify(notifications));
    localStorage.setItem('csc_offline',       JSON.stringify(offlineMode));
    localStorage.setItem('csc_language',      JSON.stringify(language));
    localStorage.setItem('csc_theme',         JSON.stringify(theme));
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const Section = ({ icon: Icon, title, children }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center space-x-2 mb-5">
        <Icon size={18} className="text-blue-600" />
        <h2 className="text-base font-bold text-gray-700">{title}</h2>
      </div>
      {children}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center space-x-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </button>
          <SettingsIcon size={22} className="text-blue-600" />
          <h1 className="text-xl font-bold text-gray-800">Settings</h1>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-5">

        {/* Profile */}
        <Section icon={User} title="Operator Profile">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: 'Full Name', key: 'name',  placeholder: 'Operator Name'      },
              { label: 'CSC ID',    key: 'cscId', placeholder: 'CSC-XXXXX'          },
              { label: 'Email',     key: 'email', placeholder: 'email@example.com'  },
              { label: 'Phone',     key: 'phone', placeholder: '10-digit number'    },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-sm font-medium text-gray-600 mb-1">{f.label}</label>
                <input
                  type="text"
                  value={profile[f.key]}
                  placeholder={f.placeholder}
                  onChange={e => setProfile(p => ({ ...p, [f.key]: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                />
              </div>
            ))}
          </div>
        </Section>

        {/* Preferences */}
        <Section icon={Bell} title="Preferences">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Push Notifications</p>
                <p className="text-xs text-gray-400">Alerts for high-risk applications</p>
              </div>
              <Toggle value={notifications} onChange={setNotifications} />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Offline Validation Mode</p>
                <p className="text-xs text-gray-400">Use cached rules when server is unavailable</p>
              </div>
              <Toggle value={offlineMode} onChange={setOfflineMode} />
            </div>
          </div>
        </Section>

        {/* Language & Theme */}
        <Section icon={Globe} title="Language & Theme">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Interface Language</p>
                <p className="text-xs text-gray-400">Choose display language</p>
              </div>
              <select
                value={language}
                onChange={e => setLanguage(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Theme</p>
                <p className="text-xs text-gray-400">Light or dark interface</p>
              </div>
              <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
                {[
                  { val: 'light', icon: Sun,  label: 'Light' },
                  { val: 'dark',  icon: Moon, label: 'Dark'  },
                ].map(({ val, icon: Icon, label }) => (
                  <button
                    key={val}
                    onClick={() => setTheme(val)}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      theme === val ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Icon size={14} />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Section>

        {/* Security */}
        <Section icon={Shield} title="Security">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {['New Password', 'Confirm Password'].map(label => (
              <div key={label}>
                <label className="block text-sm font-medium text-gray-600 mb-1">{label}</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>
        </Section>

        {/* Save */}
        <div className="flex justify-end pb-4">
          <button
            onClick={handleSave}
            className={`px-8 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200 ${
              saved
                ? 'bg-green-600 text-white scale-95'
                : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md'
            }`}
          >
            {saved ? '✓ Settings Saved!' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
