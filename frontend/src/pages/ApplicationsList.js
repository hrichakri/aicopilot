import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, FileText, AlertTriangle, Search, RefreshCw,
  CheckCircle, XCircle, Clock, Eye, ChevronDown
} from 'lucide-react';

const API = 'http://127.0.0.1:8000';

const STATUS_STYLES = {
  pending:  'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100  text-green-800',
  rejected: 'bg-red-100    text-red-800',
};

const RISK_STYLES = (score) => {
  if (score < 30) return { label: 'Low',    cls: 'bg-green-100  text-green-700',  bar: 'bg-green-500'  };
  if (score < 60) return { label: 'Medium', cls: 'bg-yellow-100 text-yellow-700', bar: 'bg-yellow-500' };
  return              { label: 'High',   cls: 'bg-red-100    text-red-700',    bar: 'bg-red-500'    };
};

const SERVICE_OPTIONS = [
  'pension', 'ration_card', 'driving_license',
  'birth_certificate', 'income_certificate',
  'caste_certificate', 'domicile_certificate',
];

export default function ApplicationsList() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [actionLoading, setActionLoading] = useState(null); // application_id being updated

  // Search & filter state
  const [search, setSearch]             = useState('');
  const [filterService, setFilterService] = useState('');
  const [filterStatus, setFilterStatus]   = useState('');
  const [filterRisk, setFilterRisk]       = useState('');

  // Expanded row for document list
  const [expandedRow, setExpandedRow]   = useState(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/applications`);
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setApplications(data.applications || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchApplications(); }, [fetchApplications]);

  const updateStatus = async (appId, status) => {
    setActionLoading(appId + status);
    try {
      const res = await fetch(`${API}/api/application-status/${appId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Update failed');
      setApplications(prev =>
        prev.map(a => a.application_id === appId ? { ...a, status } : a)
      );
    } catch (err) {
      alert(`Failed to update status: ${err.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  // Client-side filtering
  const filtered = applications.filter(app => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      (app.name || '').toLowerCase().includes(q) ||
      (app.application_id || '').toLowerCase().includes(q);

    const matchService = !filterService || app.service_type === filterService;
    const matchStatus  = !filterStatus  || app.status === filterStatus;

    const riskLabel = RISK_STYLES(app.risk_score ?? 0).label.toLowerCase();
    const matchRisk  = !filterRisk || riskLabel === filterRisk.toLowerCase();

    return matchSearch && matchService && matchStatus && matchRisk;
  });

  const clearFilters = () => {
    setSearch(''); setFilterService(''); setFilterStatus(''); setFilterRisk('');
  };

  const hasFilters = search || filterService || filterStatus || filterRisk;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button onClick={() => navigate('/dashboard')}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft size={20} />
            </button>
            <FileText size={24} className="text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-800">Applications</h1>
            {!loading && (
              <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-2 py-1 rounded-full">
                {filtered.length} / {applications.length}
              </span>
            )}
          </div>
          <button onClick={fetchApplications} disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors text-sm font-medium">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6 space-y-4">
        {/* Error banner */}
        {error && (
          <div className="flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
            <AlertTriangle size={16} />
            <span>Failed to load: {error}</span>
          </div>
        )}

        {/* Search + Filters */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <div className="flex flex-wrap gap-3 items-center">
            {/* Search */}
            <div className="relative flex-1 min-w-48">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name or App ID…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Service filter */}
            <div className="relative">
              <select value={filterService} onChange={e => setFilterService(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option value="">All Services</option>
                {SERVICE_OPTIONS.map(s => (
                  <option key={s} value={s}>{s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>

            {/* Status filter */}
            <div className="relative">
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>

            {/* Risk filter */}
            <div className="relative">
              <select value={filterRisk} onChange={e => setFilterRisk(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                <option value="">All Risk Levels</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>

            {hasFilters && (
              <button onClick={clearFilters}
                className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700 underline">
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {['Application ID', 'Name', 'Service Type', 'Risk Score', 'Status', 'Documents', 'Actions'].map(col => (
                    <th key={col}
                      className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 7 }).map((__, j) => (
                        <td key={j} className="px-5 py-4">
                          <div className="h-4 bg-gray-200 rounded animate-pulse w-20" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center text-gray-400 text-sm">
                      {hasFilters ? 'No applications match your filters.' : 'No applications found.'}
                    </td>
                  </tr>
                ) : (
                  filtered.map((app, idx) => {
                    const risk = RISK_STYLES(app.risk_score ?? 0);
                    const isExpanded = expandedRow === (app.application_id ?? idx);
                    const docs = app.documents || [];

                    return (
                      <React.Fragment key={app.application_id ?? idx}>
                        <tr className="hover:bg-gray-50 transition-colors">
                          {/* App ID */}
                          <td className="px-5 py-4 whitespace-nowrap text-sm font-mono font-medium text-blue-700">
                            {app.application_id ?? '—'}
                          </td>

                          {/* Name */}
                          <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-800 font-medium">
                            {app.name ?? '—'}
                          </td>

                          {/* Service Type */}
                          <td className="px-5 py-4 whitespace-nowrap text-sm text-gray-600 capitalize">
                            {app.service_type ? app.service_type.replace(/_/g, ' ') : '—'}
                          </td>

                          {/* Risk Score */}
                          <td className="px-5 py-4 whitespace-nowrap">
                            <div className="flex items-center space-x-2">
                              <div className="w-16 bg-gray-200 rounded-full h-1.5">
                                <div className={`h-1.5 rounded-full ${risk.bar}`}
                                  style={{ width: `${app.risk_score ?? 0}%` }} />
                              </div>
                              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${risk.cls}`}>
                                {risk.label}
                              </span>
                            </div>
                          </td>

                          {/* Status */}
                          <td className="px-5 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[app.status] ?? 'bg-gray-100 text-gray-600'}`}>
                              {app.status === 'approved' && <CheckCircle size={12} />}
                              {app.status === 'rejected' && <XCircle size={12} />}
                              {app.status === 'pending'  && <Clock size={12} />}
                              <span className="capitalize">{app.status ?? 'pending'}</span>
                            </span>
                          </td>

                          {/* Documents */}
                          <td className="px-5 py-4 whitespace-nowrap">
                            {docs.length === 0 ? (
                              <span className="text-xs text-gray-400">None</span>
                            ) : (
                              <button
                                onClick={() => setExpandedRow(isExpanded ? null : (app.application_id ?? idx))}
                                className="flex items-center space-x-1 text-xs text-blue-600 hover:text-blue-800 font-medium">
                                <Eye size={14} />
                                <span>{docs.length} file{docs.length > 1 ? 's' : ''}</span>
                              </button>
                            )}
                          </td>

                          {/* Actions */}
                          <td className="px-5 py-4 whitespace-nowrap">
                            {app.status === 'pending' ? (
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => updateStatus(app.application_id, 'approved')}
                                  disabled={!!actionLoading}
                                  className="px-3 py-1.5 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors">
                                  {actionLoading === app.application_id + 'approved' ? '…' : 'Approve'}
                                </button>
                                <button
                                  onClick={() => updateStatus(app.application_id, 'rejected')}
                                  disabled={!!actionLoading}
                                  className="px-3 py-1.5 bg-red-600 text-white text-xs font-semibold rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors">
                                  {actionLoading === app.application_id + 'rejected' ? '…' : 'Reject'}
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => updateStatus(app.application_id, 'pending')}
                                disabled={!!actionLoading}
                                className="px-3 py-1.5 bg-gray-200 text-gray-600 text-xs font-semibold rounded-lg hover:bg-gray-300 disabled:opacity-50 transition-colors">
                                Reset
                              </button>
                            )}
                          </td>
                        </tr>

                        {/* Expanded document list */}
                        {isExpanded && (
                          <tr className="bg-blue-50">
                            <td colSpan={7} className="px-5 py-3">
                              <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Uploaded Documents</p>
                              <div className="flex flex-wrap gap-2">
                                {docs.map((doc, di) => (
                                  <a
                                    key={di}
                                    href={`${API}/api/document/${encodeURIComponent(doc)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center space-x-1 px-3 py-1.5 bg-white border border-blue-200 rounded-lg text-xs text-blue-700 hover:bg-blue-100 transition-colors font-medium">
                                    <FileText size={12} />
                                    <span>{doc}</span>
                                  </a>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}