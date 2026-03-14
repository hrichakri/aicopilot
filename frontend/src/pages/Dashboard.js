import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const translations = {
  en: {
    dashboard: 'Dashboard',
    welcome: 'Welcome',
    newApp: 'New Application',
    todayApps: "Today's Applications",
    pending: 'Pending Review',
    approved: 'Approved',
    rejected: 'Rejected',
    successRate: 'Success Rate',
    quickStats: 'Quick Statistics',
    startNew: 'Start New Application'
  },
  hi: {
    dashboard: 'डैशबोर्ड',
    welcome: 'स्वागत है',
    newApp: 'नया आवेदन',
    todayApps: 'आज के आवेदन',
    pending: 'समीक्षाधीन',
    approved: 'स्वीकृत',
    rejected: 'अस्वीकृत',
    successRate: 'सफलता दर',
    quickStats: 'त्वरित आंकड़े',
    startNew: 'नया आवेदन शुरू करें'
  }
};

function Dashboard({ operator, onLogout, language, setLanguage }) {
  const navigate = useNavigate();
  const t = translations[language];
const [stats, setStats] = useState({
  total_applications: 0,
  high_risk: 0
});
useEffect(() => {
  fetch("http://127.0.0.1:8000/api/dashboard-stats")
    .then(res => res.json())
    .then(data => {
      setStats(data);
    })
    .catch(err => {
      console.error("Failed to fetch dashboard stats", err);
    });
}, []);
  return (
    <div>
      <div className="header">
        <h1>🤖 {t.dashboard}</h1>
        <div className="header-right">
          <span style={{ color: '#666' }}>{t.welcome}, {operator?.name}</span>
          <button 
            className="lang-toggle"
            onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
          >
            {language === 'en' ? 'हिंदी' : 'English'}
          </button>
          <button className="logout-btn" onClick={onLogout}>Logout</button>
        </div>
      </div>

      <div className="container">
        <div className="card" style={{ marginBottom: '20px' }}>
          <h2 style={{ marginBottom: '20px', color: '#333' }}>{t.quickStats}</h2>
          
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">{t.todayApps}</div>
              <div className="stat-value">{stats.total_applications}</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">{t.pending}</div>
              <div className="stat-value" style={{ color: '#ffc107' }}>
  {stats.high_risk}
</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">{t.approved}</div>
              <div className="stat-value" style={{ color: '#2ecc71' }}>6</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">{t.rejected}</div>
              <div className="stat-value" style={{ color: '#ff4757' }}>1</div>
            </div>
          </div>

          <div style={{ 
            marginTop: '30px', 
            padding: '20px', 
            background: '#f8f9fa', 
            borderRadius: '10px',
            textAlign: 'center'
          }}>
            <h3 style={{ marginBottom: '10px' }}>{t.successRate}</h3>
            <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#2ecc71' }}>
              85.7%
            </div>
            <p style={{ color: '#666', marginTop: '10px' }}>
              AI Co-Pilot helping reduce rejections by 42%
            </p>
          </div>
        </div>

        <div className="card">
          <h2 style={{ marginBottom: '20px', color: '#333' }}>{t.newApp}</h2>
          <p style={{ color: '#666', marginBottom: '20px' }}>
            Start a new government service application with AI-powered validation
          </p>
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/application')}
            style={{ fontSize: '18px', padding: '15px 40px' }}
          >
            ➕ {t.startNew}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
