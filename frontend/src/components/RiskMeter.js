import React from 'react';

const translations = {
  en: {
    title: 'Rejection Risk',
    low: 'LOW RISK',
    medium: 'MEDIUM RISK',
    high: 'HIGH RISK'
  },
  hi: {
    title: 'अस्वीकृति जोखिम',
    low: 'कम जोखिम',
    medium: 'मध्यम जोखिम',
    high: 'उच्च जोखिम'
  }
};

function RiskMeter({ prediction, language }) {
  const t = translations[language];
  
  if (!prediction) return null;

  const riskClass = prediction.risk_level.toLowerCase();
  const percentage = Math.round(prediction.risk_score * 100);

  return (
    <div className={`risk-meter ${riskClass}`}>
      <h3 style={{ marginBottom: '15px', fontSize: '18px' }}>
        {t.title}
      </h3>
      
      <div className="risk-score" style={{ 
        color: prediction.color === 'green' ? '#2ecc71' : 
               prediction.color === 'yellow' ? '#ffc107' : '#ff4757'
      }}>
        {percentage}%
      </div>
      
      <div style={{ 
        fontSize: '20px', 
        fontWeight: 'bold',
        marginBottom: '10px'
      }}>
        {t[prediction.risk_level.toLowerCase()]}
      </div>
      
      <p style={{ fontSize: '14px', color: '#666' }}>
        {prediction.message}
      </p>

      {prediction.top_issues && prediction.top_issues.length > 0 && (
        <div style={{ 
          marginTop: '15px', 
          padding: '10px', 
          background: 'white', 
          borderRadius: '5px',
          fontSize: '13px'
        }}>
          <strong>Top Issues:</strong>
          <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
            {prediction.top_issues.map((issue, idx) => (
              <li key={idx} style={{ marginBottom: '5px' }}>{issue}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default RiskMeter;
