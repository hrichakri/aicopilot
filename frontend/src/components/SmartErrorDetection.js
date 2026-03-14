import React, { useState } from 'react';
import { AlertCircle, CheckCircle, FileText, User, Calendar, MapPin, CreditCard } from 'lucide-react';

const SmartErrorDetection = () => {
  const [formData, setFormData] = useState({
    name: '',
    aadhaar: '',
    age: '',
    address: '',
    pincode: '',
    phone: '',
    documents: []
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = (name, value) => {
    let error = '';

    switch (name) {
      case 'aadhaar':
        if (value && !/^\d{12}$/.test(value)) {
          error = 'Aadhaar must be exactly 12 digits';
        }
        break;
      case 'age':
        if (value && (value < 18 || value > 120)) {
          error = 'Age must be between 18 and 120';
        }
        if (value && value < 60) {
          error = 'Pension age must be 60 or above';
        }
        break;
      case 'phone':
        if (value && !/^\d{10}$/.test(value)) {
          error = 'Phone must be exactly 10 digits';
        }
        break;
      case 'pincode':
        if (value && !/^\d{6}$/.test(value)) {
          error = 'PIN code must be exactly 6 digits';
        }
        break;
      case 'name':
        if (value && value.length < 3) {
          error = 'Name must be at least 3 characters';
        }
        break;
      case 'address':
        if (value && value.length < 10) {
          error = 'Address must be at least 10 characters';
        }
        break;
      default:
        break;
    }

    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    const error = validateField(name, value);
    setErrors({ ...errors, [name]: error });
  };

  const handleBlur = (name) => {
    setTouched({ ...touched, [name]: true });
  };

  const getFieldStatus = (name) => {
    if (!touched[name]) return null;
    if (errors[name]) return 'error';
    if (formData[name]) return 'success';
    return null;
  };

  const fields = [
    { name: 'name', label: 'Full Name', icon: User, type: 'text', placeholder: 'Enter full name' },
    { name: 'aadhaar', label: 'Aadhaar Number', icon: CreditCard, type: 'text', placeholder: '12-digit Aadhaar' },
    { name: 'age', label: 'Age', icon: Calendar, type: 'number', placeholder: 'Enter age' },
    { name: 'phone', label: 'Phone Number', icon: FileText, type: 'text', placeholder: '10-digit phone' },
    { name: 'address', label: 'Address', icon: MapPin, type: 'text', placeholder: 'Complete address' },
    { name: 'pincode', label: 'PIN Code', icon: MapPin, type: 'text', placeholder: '6-digit PIN' }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-800">Smart Error Detection</h3>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">AI Monitoring</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((field) => {
          const Icon = field.icon;
          const status = getFieldStatus(field.name);

          return (
            <div key={field.name}>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {field.label}
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                  <Icon size={18} className="text-gray-400" />
                </div>
                <input
                  type={field.type}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  onBlur={() => handleBlur(field.name)}
                  placeholder={field.placeholder}
                  className={`w-full pl-10 pr-10 py-2.5 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                    status === 'error'
                      ? 'border-red-500 focus:ring-red-500 bg-red-50'
                      : status === 'success'
                      ? 'border-green-500 focus:ring-green-500 bg-green-50'
                      : 'border-gray-300 focus:ring-blue-500'
                  }`}
                />
                {status && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    {status === 'error' ? (
                      <AlertCircle size={18} className="text-red-500" />
                    ) : (
                      <CheckCircle size={18} className="text-green-500" />
                    )}
                  </div>
                )}
              </div>
              {touched[field.name] && errors[field.name] && (
                <p className="mt-1 text-xs text-red-600 flex items-center space-x-1">
                  <AlertCircle size={12} />
                  <span>{errors[field.name]}</span>
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h4 className="text-sm font-semibold text-blue-800 mb-2">Required Documents</h4>
        <div className="space-y-2">
          {['Income Certificate', 'Age Proof', 'Address Proof', 'Bank Passbook'].map((doc, idx) => (
            <div key={idx} className="flex items-center justify-between">
              <span className="text-sm text-gray-700">{doc}</span>
              <span className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded">Missing</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SmartErrorDetection;
