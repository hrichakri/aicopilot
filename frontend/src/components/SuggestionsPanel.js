import React from 'react';

const translations = {
  en: {
    title: 'AI Suggestions',
    errors: 'Errors',
    warnings: 'Warnings',
    suggestions: 'Suggestions',
    noIssues: 'No issues found! Form looks good.'
  },
  hi: {
    title: 'AI सुझाव',
    errors: 'त्रुटियाँ',
    warnings: 'चेतावनियाँ',
    suggestions: 'सुझाव',
    noIssues: 'कोई समस्या नहीं मिली! फॉर्म अच्छा लग रहा है।'
  }
};

function SuggestionsPanel({ validation, language }) {
  const t = translations[language];
  
  if (!validation) return null;

  const hasIssues = validation.errors?.length > 0 || 
                    validation.warnings?.length > 0 || 
                    validation.suggestions?.length > 0;

  return (
    <div className="suggestions-panel">
      <h3 style={{ marginBottom: '15px', fontSize: '18px' }}>
        🤖 {t.title}
      </h3>

      {!hasIssues && (
        <div style={{ 
          padding: '15px', 
          background: '#d4edda', 
          borderRadius: '5px',
          color: '#155724'
        }}>
          ✓ {t.noIssues}
        </div>
      )}

      {validation.errors && validation.errors.length > 0 && (
        <div style={{ marginBottom: '15px' }}>
          <h4 style={{ 
            color: '#ff4757', 
            fontSize: '14px', 
            marginBottom: '10px',
            fontWeight: 'bold'
          }}>
            ❌ {t.errors}
          </h4>
          {validation.errors.map((error, idx) => (
            <div key={idx} className="suggestion-item error-item">
              {error}
            </div>
          ))}
        </div>
      )}

      {validation.warnings && validation.warnings.length > 0 && (
        <div style={{ marginBottom: '15px' }}>
          <h4 style={{ 
            color: '#ffc107', 
            fontSize: '14px', 
            marginBottom: '10px',
            fontWeight: 'bold'
          }}>
            ⚠️ {t.warnings}
          </h4>
          {validation.warnings.map((warning, idx) => (
            <div key={idx} className="suggestion-item warning-item">
              {warning}
            </div>
          ))}
        </div>
      )}

      {validation.suggestions && validation.suggestions.length > 0 && (
        <div>
          <h4 style={{ 
            color: '#667eea', 
            fontSize: '14px', 
            marginBottom: '10px',
            fontWeight: 'bold'
          }}>
            💡 {t.suggestions}
          </h4>
          {validation.suggestions.map((suggestion, idx) => (
            <div key={idx} className="suggestion-item">
              {suggestion}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SuggestionsPanel;
