import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, CheckCircle, XCircle, Loader, FileText } from 'lucide-react';

const API = 'http://127.0.0.1:8000';

export default function BulkUpload() {
  const navigate  = useNavigate();
  const inputRef  = useRef(null);
  const [files, setFiles]   = useState([]);   // { name, status: 'pending'|'uploading'|'done'|'error', filename }
  const [dragging, setDragging] = useState(false);

  const addFiles = (fileList) => {
    const newEntries = Array.from(fileList).map(f => ({
      file: f, name: f.name, status: 'pending', filename: null, error: null,
    }));
    setFiles(prev => [...prev, ...newEntries]);
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const uploadAll = async () => {
    setFiles(prev => prev.map(f => f.status === 'pending' ? { ...f, status: 'uploading' } : f));

    for (let i = 0; i < files.length; i++) {
      if (files[i].status !== 'pending') continue;
      const entry = files[i];

      setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, status: 'uploading' } : f));

      try {
        const fd = new FormData();
        fd.append('file', entry.file);
        const res = await fetch(`${API}/api/upload-document`, { method: 'POST', body: fd });
        if (!res.ok) throw new Error(`Server error ${res.status}`);
        const data = await res.json();
        setFiles(prev => prev.map((f, idx) =>
          idx === i ? { ...f, status: 'done', filename: data.filename } : f));
      } catch (e) {
        setFiles(prev => prev.map((f, idx) =>
          idx === i ? { ...f, status: 'error', error: e.message } : f));
      }
    }
  };

  const removeFile = (i) => setFiles(prev => prev.filter((_, idx) => idx !== i));
  const pending    = files.filter(f => f.status === 'pending').length;
  const done       = files.filter(f => f.status === 'done').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center space-x-3">
          <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </button>
          <Upload size={22} className="text-teal-600" />
          <h1 className="text-xl font-bold text-gray-800">Bulk Upload</h1>
          {files.length > 0 && (
            <span className="ml-auto text-xs text-gray-500">{done}/{files.length} uploaded</span>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-5">
        {/* Drop zone */}
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
            dragging ? 'border-teal-500 bg-teal-50' : 'border-gray-300 hover:border-teal-400 hover:bg-teal-50/30'
          }`}
        >
          <Upload size={36} className="mx-auto text-teal-500 mb-3" />
          <p className="text-sm font-semibold text-gray-700">Drag & drop files here</p>
          <p className="text-xs text-gray-400 mt-1">or click to browse — PDF, JPG, PNG, DOC</p>
          <input ref={inputRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            className="hidden" onChange={e => addFiles(e.target.files)} />
        </div>

        {/* File list */}
        {files.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-5 py-3 border-b flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-700">Files ({files.length})</h3>
              {pending > 0 && (
                <button onClick={uploadAll}
                  className="flex items-center space-x-1.5 px-4 py-1.5 bg-teal-600 text-white text-xs font-semibold rounded-lg hover:bg-teal-700 transition-colors">
                  <Upload size={13} /><span>Upload All ({pending})</span>
                </button>
              )}
            </div>
            <ul className="divide-y divide-gray-100">
              {files.map((f, i) => (
                <li key={i} className="flex items-center space-x-3 px-5 py-3">
                  <FileText size={18} className="text-gray-400 flex-shrink-0" />
                  <span className="flex-1 text-sm text-gray-700 truncate">{f.name}</span>
                  {f.status === 'pending'   && <span className="text-xs text-gray-400">Pending</span>}
                  {f.status === 'uploading' && <Loader size={16} className="text-teal-500 animate-spin" />}
                  {f.status === 'done'      && <CheckCircle size={16} className="text-green-500" />}
                  {f.status === 'error'     && (
                    <span className="text-xs text-red-500 flex items-center space-x-1">
                      <XCircle size={14} /><span>{f.error}</span>
                    </span>
                  )}
                  {f.status === 'pending' && (
                    <button onClick={() => removeFile(i)} className="p-1 hover:bg-gray-100 rounded">
                      <XCircle size={14} className="text-gray-400" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {done > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-4 text-sm text-green-700 font-medium">
            ✅ {done} file{done > 1 ? 's' : ''} uploaded successfully to the server.
          </div>
        )}
      </div>
    </div>
  );
}
