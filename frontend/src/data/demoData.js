// Demo Data for AI Co-Pilot Dashboard
// Use this data to populate components during development

export const demoApplications = [
  {
    id: 'APP-2024-1240',
    citizenName: 'Rajesh Kumar',
    age: 62,
    aadhaar: '123456789012',
    phone: '9876543210',
    serviceType: 'Old Age Pension',
    status: 'approved',
    riskScore: 15,
    documents: ['Age Proof', 'Address Proof', 'Bank Passbook'],
    missingDocs: [],
    submittedDate: '2024-01-15',
    errors: []
  },
  {
    id: 'APP-2024-1239',
    citizenName: 'Priya Sharma',
    age: 28,
    aadhaar: '987654321098',
    phone: '9123456789',
    serviceType: 'Ration Card',
    status: 'pending',
    riskScore: 45,
    documents: ['Address Proof'],
    missingDocs: ['Income Certificate', 'Family Photo'],
    submittedDate: '2024-01-15',
    errors: ['Missing income certificate']
  },
  {
    id: 'APP-2024-1238',
    citizenName: 'Amit Patel',
    age: 55,
    aadhaar: '456789012345',
    phone: '9988776655',
    serviceType: 'Old Age Pension',
    status: 'high-risk',
    riskScore: 78,
    documents: ['Address Proof'],
    missingDocs: ['Income Certificate', 'Age Proof', 'Bank Passbook'],
    submittedDate: '2024-01-15',
    errors: [
      'Age 55 - not eligible (minimum 60)',
      'Missing income certificate',
      'Missing age proof'
    ]
  }
];

export const validationRules = {
  aadhaar: {
    pattern: /^\d{12}$/,
    message: 'Aadhaar must be exactly 12 digits'
  },
  phone: {
    pattern: /^\d{10}$/,
    message: 'Phone must be exactly 10 digits'
  },
  pincode: {
    pattern: /^\d{6}$/,
    message: 'PIN code must be exactly 6 digits'
  }
};

export default {
  demoApplications,
  validationRules
};
