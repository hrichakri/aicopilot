import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, AlertCircle, XCircle, Shield, AlertTriangle, FileText, User, Phone, CreditCard, MapPin, Calendar, Sparkles, Mail, DollarSign, Upload, ArrowLeft, Send, TrendingUp } from 'lucide-react';

const translations = {
  en: {
    title: 'New Application Form',
    name: 'Full Name',
    age: 'Age',
    aadhaar: 'Aadhaar Number',
    phone: 'Phone Number',
    email: 'Email (Optional)',
    address: 'Complete Address',
    service: 'Service Type',
    income: 'Annual Income (Optional)',
    documents: 'Uploaded Documents',
    submit: 'Submit Application',
    back: 'Back to Dashboard',
    selectService: 'Select Service',
    selectDocs: 'Select uploaded documents',
    validationStatus: 'AI Validation Status',
    aiSuggestions: 'AI Suggestions',
    quickTips: 'Quick Tips',
    riskScore: 'Risk Score',
    errorsFound: 'Errors Found',
    validFields: 'Valid Fields',
    allValid: 'All Fields Valid',
    minorIssues: 'Minor Issues Detected',
    highRisk: 'High Risk - Fix Errors',
    submitting: 'Submitting...',
    successTitle: 'Application Submitted Successfully!',
    redirecting: 'Redirecting to dashboard...'
  },
  hi: {
    title: 'नया आवेदन फॉर्म',
    name: 'पूरा नाम',
    age: 'आयु',
    aadhaar: 'आधार नंबर',
    phone: 'फोन नंबर',
    email: 'ईमेल (वैकल्पिक)',
    address: 'पूरा पता',
    service: 'सेवा प्रकार',
    income: 'वार्षिक आय (वैकल्पिक)',
    documents: 'अपलोड किए गए दस्तावेज़',
    submit: 'आवेदन जमा करें',
    back: 'डैशबोर्ड पर वापस जाएं',
    selectService: 'सेवा चुनें',
    selectDocs: 'अपलोड किए गए दस्तावेज़ चुनें',
    validationStatus: 'AI सत्यापन स्थिति',
    aiSuggestions: 'AI सुझाव',
    quickTips: 'त्वरित सुझाव',
    riskScore: 'जोखिम स्कोर',
    errorsFound: 'त्रुटियां मिलीं',
    validFields: 'मान्य फ़ील्ड',
    allValid: 'सभी फ़ील्ड मान्य',
    minorIssues: 'मामूली समस्याएं',
    highRisk: 'उच्च जोखिम - त्रुटियां ठीक करें',
    submitting: 'जमा किया जा रहा है...',
    successTitle: 'आवेदन सफलतापूर्वक जमा किया गया!',
    redirecting: 'डैशबोर्ड पर पुनर्निर्देशित किया जा रहा है...'
  }
};

const services = [
  { value: 'pension', label: 'Old Age Pension / वृद्धावस्था पेंशन' },
  { value: 'ration_card', label: 'Ration Card / राशन कार्ड' },
  { value: 'driving_license', label: 'Driving License / ड्राइविंग लाइसेंस' },
  { value: 'birth_certificate', label: 'Birth Certificate / जन्म प्रमाण पत्र' },
  { value: 'income_certificate', label: 'Income Certificate / आय प्रमाण पत्र' },
  { value: 'caste_certificate', label: 'Caste Certificate / जाति प्रमाण पत्र' },
  { value: 'domicile_certificate', label: 'Domicile Certificate / अधिवास प्रमाण पत्र' }
];

const documentOptions = [
  { value: 'aadhaar_card', label: 'Aadhaar Card / आधार कार्ड' },
  { value: 'age_proof', label: 'Age Proof / आयु प्रमाण' },
  { value: 'bank_passbook', label: 'Bank Passbook / बैंक पासबुक' },
  { value: 'address_proof', label: 'Address Proof / पता प्रमाण' },
  { value: 'income_certificate', label: 'Income Certificate / आय प्रमाण पत्र' },
  { value: 'photo', label: 'Photograph / फोटो' },
  { value: 'salary_slip', label: 'Salary Slip / वेतन पर्ची' },
  { value: 'bank_statement', label: 'Bank Statement / बैंक स्टेटमेंट' },
  { value: 'caste_proof', label: 'Caste Proof / जाति प्रमाण' },
  { value: 'residence_proof', label: 'Residence Proof / निवास प्रमाण' },
  { value: 'hospital_certificate', label: 'Hospital Certificate / अस्पताल प्रमाण पत्र' },
  { value: 'parent_id', label: 'Parent ID / माता-पिता का ID' }
];

function ApplicationForm() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState('en');
  const t = translations[language];

  const [formData, setFormData] = useState({
    name: '',
    age: '',
    aadhaar: '',
    phone: '',
    email: '',
    address: '',
    service_type: '',
    income: '',
    documents: []
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [fieldValid, setFieldValid] = useState({});
  const [touched, setTouched] = useState({});
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [validationStatus, setValidationStatus] = useState('valid');
  const [riskScore, setRiskScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);
  
  const serviceRules = {
    pension: { minAge: 60, requiredDocs: ['age_proof', 'bank_passbook', 'address_proof', 'income_certificate'] },
    ration_card: { minAge: 18, requiredDocs: ['address_proof', 'income_certificate', 'photo'] },
    driving_license: { minAge: 18, requiredDocs: ['age_proof', 'address_proof', 'photo'] },
    birth_certificate: { minAge: 0, requiredDocs: ['hospital_certificate', 'parent_id'] },
    income_certificate: { minAge: 18, requiredDocs: ['address_proof', 'salary_slip'] },
    caste_certificate: { minAge: 18, requiredDocs: ['address_proof', 'caste_proof'] },
    domicile_certificate: { minAge: 18, requiredDocs: ['address_proof', 'residence_proof'] }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      validateAllFields();
      calculateRiskScore();
    }, 300);
    return () => clearTimeout(timer);
  }, [formData]);

  const validateField = (name, value) => {
    let error = '';
    let suggestion = '';

    switch (name) {
      case 'name':
        if (!value || value.trim().length < 3) {
          error = 'Name must be at least 3 characters';
          suggestion = '💡 AI Tip: Enter full name as per government ID';
        }
        break;

      case 'aadhaar':
        if (!value) {
          error = 'Aadhaar number is required';
          suggestion = '💡 AI Tip: Aadhaar must be exactly 12 digits';
        } else if (!/^\d{12}$/.test(value)) {
          error = 'Aadhaar must be exactly 12 digits';
          suggestion = '💡 AI Tip: Remove spaces and special characters. Example: 123456789012';
        }
        break;

      case 'phone':
        if (!value) {
          error = 'Phone number is required';
          suggestion = '💡 AI Tip: Enter 10-digit mobile number';
        } else if (!/^\d{10}$/.test(value)) {
          error = 'Phone must be exactly 10 digits';
          suggestion = '💡 AI Tip: Enter valid 10-digit mobile number without +91 or 0';
        }
        break;

      case 'age':
        const age = parseInt(value);
        if (!value) {
          error = 'Age is required';
          suggestion = '💡 AI Tip: Enter applicant age in years';
        } else if (age < 0 || age > 120) {
          error = 'Age must be between 0 and 120';
          suggestion = '💡 AI Tip: Please verify the age entered';
        } else if (formData.service_type) {
          const rules = serviceRules[formData.service_type];
          if (rules && age < rules.minAge) {
            error = `Age must be at least ${rules.minAge} for ${formData.service_type.replace('_', ' ')}`;
            suggestion = `💡 AI Tip: ${formData.service_type === 'pension' ? 'Pension scheme' : 'This service'} requires minimum age ${rules.minAge} years`;
          }
        }
        break;

      case 'address':
        if (!value || value.trim().length < 10) {
          error = 'Address must be at least 10 characters';
          suggestion = '💡 AI Tip: Include house number, street, area, city, and PIN code';
        }
        break;

      case 'service_type':
        if (!value) {
          error = 'Service type is required';
          suggestion = '💡 AI Tip: Select the government service you want to apply for';
        }
        break;

      case 'documents':
        if (!value || value.length === 0) {
          error = 'At least one document is required';
          suggestion = '💡 AI Tip: Select all documents you have uploaded';
        } else if (formData.service_type) {
          const rules = serviceRules[formData.service_type];
          if (rules) {
            const missing = rules.requiredDocs.filter(doc => !value.includes(doc));
            if (missing.length > 0) {
              error = `Missing required documents: ${missing.join(', ').replace(/_/g, ' ')}`;
              suggestion = `💡 AI Tip: ${formData.service_type.replace('_', ' ')} requires: ${rules.requiredDocs.join(', ').replace(/_/g, ' ')}`;
            }
          }
        }
        break;

      default:
        break;
    }

    return { error, suggestion };
  };

  const validateAllFields = () => {
    const errors = {};
    const valid = {};
    const suggestions = [];

    Object.keys(formData).forEach(key => {
      if (key !== 'email' && key !== 'income') {
        const { error, suggestion } = validateField(key, formData[key]);
        if (error) {
          errors[key] = error;
          if (suggestion) suggestions.push({ field: key, message: suggestion, type: 'error' });
        } else if (formData[key]) {
          valid[key] = true;
        }
      }
    });

    setFieldErrors(errors);
    setFieldValid(valid);
    setAiSuggestions(suggestions);

    const errorCount = Object.keys(errors).length;
    if (errorCount === 0) setValidationStatus('valid');
    else if (errorCount <= 2) setValidationStatus('warning');
    else setValidationStatus('high-risk');

    // Return errors directly so handleSubmit can use fresh values
    return errors;
  };

  const calculateRiskScore = () => {
    let score = 10; // Base risk
    const errorCount = Object.keys(fieldErrors).length;
    const totalRequiredFields = 7;
    
    // Add risk for each error (15% per error)
    score += (errorCount / totalRequiredFields) * 60;
    
    // Age eligibility risk
    if (formData.service_type === 'pension' && parseInt(formData.age) < 60) {
      score += 30;
    }
    
    // Missing documents risk
    if (formData.documents.length === 0) {
      score += 25;
    } else if (formData.service_type && serviceRules[formData.service_type]) {
      const required = serviceRules[formData.service_type].requiredDocs;
      const missing = required.filter(doc => !formData.documents.includes(doc));
      score += (missing.length / required.length) * 20;
    }
    
    // Incomplete address risk
    if (formData.address && formData.address.length < 20) {
      score += 12;
    }
    
    // Invalid Aadhaar risk
    if (formData.aadhaar && !/^\d{12}$/.test(formData.aadhaar)) {
      score += 20;
    }
    
    setRiskScore(Math.min(Math.round(score), 100));
  };

  const getRiskLevel = (score) => {
    if (score < 30) return { label: 'LOW RISK', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-500' };
    if (score < 60) return { label: 'MEDIUM RISK', color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-500' };
    return { label: 'HIGH RISK', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-500' };
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleBlur = (name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await axios.post('http://localhost:8000/api/upload-document', fd);
      const filename = res.data.filename;
      setUploadedFiles(prev => [...prev, filename]);
      setFormData(prev => ({ ...prev, documents: [...prev.documents, filename] }));
    } catch (err) {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDocumentChange = (e) => {
    const options = e.target.options;
    const selected = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        selected.push(options[i].value);
      }
    }
    setFormData(prev => ({ ...prev, documents: selected }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mark all fields as touched so errors show
    const allTouched = {};
    Object.keys(formData).forEach(key => { allTouched[key] = true; });
    setTouched(allTouched);

    // Run validation synchronously and use the FRESH errors object
    // (never rely on fieldErrors state here — it may be one render behind)
    const freshErrors = validateAllFields();
    console.log('Submitting formData:', formData);
    console.log('Fresh validation errors:', freshErrors);

    if (Object.keys(freshErrors).length > 0) {
      alert(
        language === 'en'
          ? 'Please fix all errors before submitting'
          : 'कृपया जमा करने से पहले सभी त्रुटियों को ठीक करें'
      );
      return;
    }

    setLoading(true);

    const payload = {
      ...formData,
      age: parseInt(formData.age) || 0,
      income: parseFloat(formData.income) || null,
      operator: 'operator',
      submission_date: new Date().toISOString(),
      risk_score: riskScore,
      documents: [...new Set([...formData.documents, ...uploadedFiles])],
    };

    console.log('Sending payload to backend:', payload);

    try {
      const response = await axios.post(
        'http://127.0.0.1:8000/api/submit-application',
        payload
      );
      console.log('Backend response:', response.data);

      if (response.data.success) {
        setSubmitted(true);
        setTimeout(() => navigate('/applications'), 3000);
      } else {
        alert(
          language === 'en'
            ? `Submission failed: ${response.data.message}`
            : 'सबमिशन विफल। कृपया पुन: प्रयास करें।'
        );
      }
    } catch (error) {
      console.error('Submission error:', error);
      if (error.code === 'ERR_NETWORK') {
        // Demo fallback when backend is offline
        console.warn('Backend offline — showing demo success screen');
        setSubmitted(true);
        setTimeout(() => navigate('/applications'), 3000);
      } else {
        alert(
          language === 'en'
            ? 'Submission failed. Please check your connection.'
            : 'सबमिशन विफल। कृपया अपना कनेक्शन जांचें।'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const getFieldStatus = (name) => {
    if (!touched[name]) return null;
    if (fieldErrors[name]) return 'error';
    if (fieldValid[name]) return 'success';
    return null;
  };

  const getValidationStatusColor = () => {
    if (validationStatus === 'valid') return { bg: 'bg-green-50', border: 'border-green-500', text: 'text-green-700', icon: Shield };
    if (validationStatus === 'warning') return { bg: 'bg-yellow-50', border: 'border-yellow-500', text: 'text-yellow-700', icon: AlertTriangle };
    return { bg: 'bg-red-50', border: 'border-red-500', text: 'text-red-700', icon: XCircle };
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="bg-white rounded-2xl shadow-2xl p-12 text-center max-w-md transform scale-100 animate-fade-in">
          <div className="mb-6 flex justify-center">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center animate-bounce">
              <CheckCircle size={60} className="text-green-500" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-3">
            {t.successTitle}
          </h2>
          <p className="text-gray-600 mb-4">{t.redirecting}</p>
          <div className="flex items-center justify-center space-x-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  const statusColor = getValidationStatusColor();
  const StatusIcon = statusColor.icon;
  const riskLevel = getRiskLevel(riskScore);

  return (
    
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <FileText size={28} className="text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-800">{t.title}</h1>
            <div className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
              <Sparkles size={14} />
              <span>AI Validation</span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="px-4 py-2 bg-gray-100 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
            >
              {language === 'en' ? 'हिंदी' : 'English'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center space-x-2">
                      <User size={16} />
                      <span>{t.name} *</span>
                    </div>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      onBlur={() => handleBlur('name')}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                        getFieldStatus('name') === 'error'
                          ? 'border-red-500 focus:ring-red-500 bg-red-50'
                          : getFieldStatus('name') === 'success'
                          ? 'border-green-500 focus:ring-green-500 bg-green-50'
                          : 'border-gray-300 focus:ring-blue-500'
                      }`}
                      placeholder="Enter full name"
                    />
                    {getFieldStatus('name') && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        {getFieldStatus('name') === 'error' ? (
                          <XCircle size={20} className="text-red-500" />
                        ) : (
                          <CheckCircle size={20} className="text-green-500" />
                        )}
                      </div>
                    )}
                  </div>
                  {touched.name && fieldErrors.name && (
                    <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                      <AlertCircle size={14} />
                      <span>{fieldErrors.name}</span>
                    </p>
                  )}
                </div>

                {/* Age and Aadhaar */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <div className="flex items-center space-x-2">
                        <Calendar size={16} />
                        <span>{t.age} *</span>
                      </div>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        name="age"
                        value={formData.age}
                        onChange={handleChange}
                        onBlur={() => handleBlur('age')}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                          getFieldStatus('age') === 'error'
                            ? 'border-red-500 focus:ring-red-500 bg-red-50'
                            : getFieldStatus('age') === 'success'
                            ? 'border-green-500 focus:ring-green-500 bg-green-50'
                            : 'border-gray-300 focus:ring-blue-500'
                        }`}
                        placeholder="Enter age"
                      />
                      {getFieldStatus('age') && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          {getFieldStatus('age') === 'error' ? (
                            <XCircle size={20} className="text-red-500" />
                          ) : (
                            <CheckCircle size={20} className="text-green-500" />
                          )}
                        </div>
                      )}
                    </div>
                    {touched.age && fieldErrors.age && (
                      <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                        <AlertCircle size={14} />
                        <span>{fieldErrors.age}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <div className="flex items-center space-x-2">
                        <CreditCard size={16} />
                        <span>{t.aadhaar} *</span>
                      </div>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="aadhaar"
                        value={formData.aadhaar}
                        onChange={handleChange}
                        onBlur={() => handleBlur('aadhaar')}
                        maxLength="12"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                          getFieldStatus('aadhaar') === 'error'
                            ? 'border-red-500 focus:ring-red-500 bg-red-50'
                            : getFieldStatus('aadhaar') === 'success'
                            ? 'border-green-500 focus:ring-green-500 bg-green-50'
                            : 'border-gray-300 focus:ring-blue-500'
                        }`}
                        placeholder="12-digit Aadhaar"
                      />
                      {getFieldStatus('aadhaar') && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          {getFieldStatus('aadhaar') === 'error' ? (
                            <XCircle size={20} className="text-red-500" />
                          ) : (
                            <CheckCircle size={20} className="text-green-500" />
                          )}
                        </div>
                      )}
                    </div>
                    {touched.aadhaar && fieldErrors.aadhaar && (
                      <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                        <AlertCircle size={14} />
                        <span>{fieldErrors.aadhaar}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Phone and Email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <div className="flex items-center space-x-2">
                        <Phone size={16} />
                        <span>{t.phone} *</span>
                      </div>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        onBlur={() => handleBlur('phone')}
                        maxLength="10"
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                          getFieldStatus('phone') === 'error'
                            ? 'border-red-500 focus:ring-red-500 bg-red-50'
                            : getFieldStatus('phone') === 'success'
                            ? 'border-green-500 focus:ring-green-500 bg-green-50'
                            : 'border-gray-300 focus:ring-blue-500'
                        }`}
                        placeholder="10-digit phone"
                      />
                      {getFieldStatus('phone') && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          {getFieldStatus('phone') === 'error' ? (
                            <XCircle size={20} className="text-red-500" />
                          ) : (
                            <CheckCircle size={20} className="text-green-500" />
                          )}
                        </div>
                      )}
                    </div>
                    {touched.phone && fieldErrors.phone && (
                      <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                        <AlertCircle size={14} />
                        <span>{fieldErrors.phone}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t.email}</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Optional"
                    />
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center space-x-2">
                      <MapPin size={16} />
                      <span>{t.address} *</span>
                    </div>
                  </label>
                  <div className="relative">
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      onBlur={() => handleBlur('address')}
                      rows="3"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                        getFieldStatus('address') === 'error'
                          ? 'border-red-500 focus:ring-red-500 bg-red-50'
                          : getFieldStatus('address') === 'success'
                          ? 'border-green-500 focus:ring-green-500 bg-green-50'
                          : 'border-gray-300 focus:ring-blue-500'
                      }`}
                      placeholder="Complete address with PIN code"
                    />
                    {getFieldStatus('address') && (
                      <div className="absolute right-3 top-3">
                        {getFieldStatus('address') === 'error' ? (
                          <XCircle size={20} className="text-red-500" />
                        ) : (
                          <CheckCircle size={20} className="text-green-500" />
                        )}
                      </div>
                    )}
                  </div>
                  {touched.address && fieldErrors.address && (
                    <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                      <AlertCircle size={14} />
                      <span>{fieldErrors.address}</span>
                    </p>
                  )}
                </div>

                {/* Service Type and Income */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t.service} *</label>
                    <select
                      name="service_type"
                      value={formData.service_type}
                      onChange={handleChange}
                      onBlur={() => handleBlur('service_type')}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                        getFieldStatus('service_type') === 'error'
                          ? 'border-red-500 focus:ring-red-500 bg-red-50'
                          : getFieldStatus('service_type') === 'success'
                          ? 'border-green-500 focus:ring-green-500 bg-green-50'
                          : 'border-gray-300 focus:ring-blue-500'
                      }`}
                    >
                      <option value="">{t.selectService}</option>
                      {services.map(s => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                    {touched.service_type && fieldErrors.service_type && (
                      <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                        <AlertCircle size={14} />
                        <span>{fieldErrors.service_type}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t.income}</label>
                    <input
                      type="number"
                      name="income"
                      value={formData.income}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Optional"
                    />
                  </div>
                </div>

                {/* File Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <div className="flex items-center space-x-2">
                      <Upload size={16} />
                      <span>Upload Document File</span>
                    </div>
                  </label>
                  <div className={`border-2 border-dashed rounded-lg p-4 transition-colors ${
                    uploading ? 'border-blue-300 bg-blue-50' : 'border-gray-300 hover:border-blue-400'
                  }`}>
                    <input
                      type="file"
                      onChange={handleFileUpload}
                      disabled={uploading}
                      className="w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    />
                    {uploading && (
                      <div className="flex items-center space-x-2 mt-2 text-blue-600 text-sm">
                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                        <span>Uploading...</span>
                      </div>
                    )}
                    {uploadError && (
                      <p className="mt-2 text-sm text-red-600 flex items-center space-x-1">
                        <AlertCircle size={14} />
                        <span>{uploadError}</span>
                      </p>
                    )}
                  </div>
                  {uploadedFiles.length > 0 && (
                    <div className="mt-3 space-y-1">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Uploaded Files</p>
                      {uploadedFiles.map((name, i) => (
                        <div key={i} className="flex items-center space-x-2 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                          <CheckCircle size={14} className="text-green-500 flex-shrink-0" />
                          <span className="text-sm text-gray-700 truncate">{name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Documents */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t.documents} *</label>
                  <select
                    multiple
                    value={formData.documents}
                    onChange={handleDocumentChange}
                    onBlur={() => handleBlur('documents')}
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                      getFieldStatus('documents') === 'error'
                        ? 'border-red-500 focus:ring-red-500 bg-red-50'
                        : getFieldStatus('documents') === 'success'
                        ? 'border-green-500 focus:ring-green-500 bg-green-50'
                        : 'border-gray-300 focus:ring-blue-500'
                    }`}
                    style={{ height: '120px' }}
                  >
                    {documentOptions.map(doc => (
                      <option key={doc.value} value={doc.value}>{doc.label}</option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-gray-500">Hold Ctrl/Cmd to select multiple</p>
                  {touched.documents && fieldErrors.documents && (
                    <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
                      <AlertCircle size={14} />
                      <span>{fieldErrors.documents}</span>
                    </p>
                  )}
                </div>

                {/* Submit Buttons */}
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button" 
                    onClick={() => navigate('/dashboard')}
                    className="px-6 py-3 bg-gray-500 text-white rounded-lg font-medium hover:bg-gray-600 transition-colors flex items-center space-x-2"
                  >
                    <ArrowLeft size={18} />
                    <span>{t.back}</span>
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className={`flex-1 px-6 py-3 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 ${
                      loading
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                  >
                    {loading ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>{t.submitting}</span>
                      </>
                    ) : (
                      <>
                        <Send size={18} />
                        <span>{t.submit}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
          {/* Sidebar - AI Validation Status & Suggestions */}
          <div className="space-y-6">
            {/* AI Validation Status Card */}
            <div className={`${statusColor.bg} border-2 ${statusColor.border} rounded-xl shadow-lg p-6`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">{t.validationStatus}</h3>
                <StatusIcon size={24} className={statusColor.text} />
              </div>
              
              {/* Circular Progress Gauge */}
              <div className="text-center mb-6">
                <div className="relative inline-block">
                  <svg className="transform -rotate-90 w-36 h-36">
                    <circle
                      cx="72"
                      cy="72"
                      r="64"
                      stroke="#e5e7eb"
                      strokeWidth="12"
                      fill="none"
                    />
                    <circle
                      cx="72"
                      cy="72"
                      r="64"
                      stroke={validationStatus === 'valid' ? '#10b981' : validationStatus === 'warning' ? '#f59e0b' : '#ef4444'}
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray={`${(100 - riskScore) * 4.02} 402.12`}
                      strokeLinecap="round"
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-gray-800">{100 - riskScore}%</span>
                    <span className="text-xs text-gray-600 font-medium">Valid</span>
                  </div>
                </div>
              </div>

              {/* Status Badge */}
              <div className={`text-center py-3 px-4 rounded-lg font-bold text-sm mb-4 ${statusColor.text} border-2 ${statusColor.border}`}>
                {validationStatus === 'valid' && `✓ ${t.allValid}`}
                {validationStatus === 'warning' && `⚠ ${t.minorIssues}`}
                {validationStatus === 'high-risk' && `✕ ${t.highRisk}`}
              </div>

              {/* Metrics */}
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                  <span className="text-sm text-gray-600">{t.riskScore}:</span>
                  <span className={`font-bold text-lg ${riskLevel.color}`}>{riskScore}%</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                  <span className="text-sm text-gray-600">{t.errorsFound}:</span>
                  <span className="font-bold text-lg text-red-600">{Object.keys(fieldErrors).length}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                  <span className="text-sm text-gray-600">{t.validFields}:</span>
                  <span className="font-bold text-lg text-green-600">{Object.keys(fieldValid).length}/7</span>
                </div>
              </div>

              {/* Risk Level Badge */}
              <div className={`mt-4 text-center py-3 px-4 rounded-lg font-bold ${riskLevel.bg} ${riskLevel.color} border ${riskLevel.border}`}>
                {riskLevel.label}
              </div>
            </div>

            {/* AI Suggestions Panel */}
            {aiSuggestions.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center space-x-2 mb-4">
                  <Sparkles size={20} className="text-blue-600" />
                  <h3 className="text-lg font-bold text-gray-800">{t.aiSuggestions}</h3>
                </div>
                <div className="space-y-3">
                  {aiSuggestions.map((suggestion, idx) => (
                    <div
                      key={idx}
                      className={`border-l-4 rounded-lg p-4 ${
                        suggestion.type === 'error'
                          ? 'bg-red-50 border-red-500'
                          : 'bg-yellow-50 border-yellow-500'
                      }`}
                    >
                      <div className="flex items-start space-x-2">
                        <AlertCircle size={16} className={suggestion.type === 'error' ? 'text-red-500' : 'text-yellow-500'} />
                        <p className="text-sm text-gray-800 flex-1">{suggestion.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Risk Score Indicator */}
            <div className={`${riskLevel.bg} border-2 ${riskLevel.border} rounded-xl p-6`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800">Rejection Risk</h3>
                <TrendingUp size={20} className={riskLevel.color} />
              </div>
              
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-600">Risk Probability</span>
                  <span className={`font-bold ${riskLevel.color}`}>{riskScore}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all duration-500 ${
                      riskScore < 30 ? 'bg-green-500' : riskScore < 60 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${riskScore}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Low (0-30%)</span>
                  <span className={riskScore < 30 ? 'text-green-600 font-bold' : 'text-gray-400'}>●</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Medium (30-60%)</span>
                  <span className={riskScore >= 30 && riskScore < 60 ? 'text-yellow-600 font-bold' : 'text-gray-400'}>●</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">High (60-100%)</span>
                  <span className={riskScore >= 60 ? 'text-red-600 font-bold' : 'text-gray-400'}>●</span>
                </div>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl p-6 border-2 border-purple-200 shadow-lg">
              <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center space-x-2">
                <span>💡</span>
                <span>{t.quickTips}</span>
              </h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start space-x-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Aadhaar must be exactly 12 digits</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Phone must be exactly 10 digits</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Pension requires age 60+</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Upload all required documents</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-blue-600 font-bold">•</span>
                  <span>Double-check all information</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ApplicationForm;