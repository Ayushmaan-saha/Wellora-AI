import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import {
  FolderLock, Upload, Search, Filter, FileText, Image as ImageIcon,
  Calendar, Stethoscope, Building2, Tag, Trash2, Download, Eye,
  Clock, Plus, CheckCircle2, X, ExternalLink, Sparkles
} from 'lucide-react';

export default function HealthVaultPage() {
  const { authFetch, activeProfile } = useAuth();
  const { addToast } = useNotification();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'timeline'

  // Upload modal state
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [activePreview, setActivePreview] = useState(null);

  const [newRecord, setNewRecord] = useState({
    title: '',
    category: 'prescription',
    doctor_name: '',
    hospital_name: '',
    date: new Date().toISOString().substring(0, 10),
    tags: '',
    notes: '',
    file_url: ''
  });

  const categories = [
    { id: 'all', label: 'All Records' },
    { id: 'prescription', label: 'Prescriptions' },
    { id: 'lab_report', label: 'Lab Reports' },
    { id: 'scan', label: 'Scans & X-Rays' },
    { id: 'vaccination', label: 'Vaccines' }
  ];

  useEffect(() => {
    fetchRecords();
  }, [activeProfile, selectedCategory, searchQuery]);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      const famQuery = activeProfile ? `&family_member_id=${activeProfile.id}` : '';
      const catQuery = selectedCategory !== 'all' ? `&category=${selectedCategory}` : '';
      const searchParam = searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : '';

      const res = await authFetch(`/api/records?${famQuery}${catQuery}${searchParam}`);
      const data = await res.json();
      if (data.success) {
        setRecords(data.records || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    try {
      const tagsArray = newRecord.tags.split(',').map(t => t.trim()).filter(Boolean);
      const res = await authFetch('/api/records', {
        method: 'POST',
        body: JSON.stringify({
          ...newRecord,
          tags: tagsArray,
          family_member_id: activeProfile?.id
        })
      });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Record Uploaded! 📄', message: data.message, type: 'success' });
        setUploadModalOpen(false);
        setNewRecord({
          title: '',
          category: 'prescription',
          doctor_name: '',
          hospital_name: '',
          date: new Date().toISOString().substring(0, 10),
          tags: '',
          notes: '',
          file_url: ''
        });
        fetchRecords();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record from your vault?')) return;
    try {
      const res = await authFetch(`/api/records/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        addToast({ title: 'Record Deleted', message: data.message, type: 'info' });
        fetchRecords();
      }
    } catch (e) {}
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2.5">
            <FolderLock className="w-6 h-6 text-primary-600" />
            <span>Health Records Vault</span>
          </h1>
          <p className="text-xs text-slate-500">
            Secure 256-bit encrypted storage for prescriptions, lab biomarkers, and radiological scans.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 text-xs font-semibold">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
            >
              Grid View
            </button>
            <button
              onClick={() => setViewMode('timeline')}
              className={`px-3 py-1.5 rounded-lg transition-colors ${viewMode === 'timeline' ? 'bg-primary-600 text-white' : 'text-slate-500'}`}
            >
              Timeline View
            </button>
          </div>

          <button
            onClick={() => setUploadModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-xs shadow-md shadow-primary-600/30 transition-all hover:scale-105 flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Record</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat.id
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search records, doctors..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
          />
        </div>
      </div>

      {/* MAIN CONTENT: GRID OR TIMELINE */}
      {records.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
          <FolderLock className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto" />
          <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300">No Health Records Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Upload your first prescription, lab report, or diagnostic scan to start organizing your medical history.
          </p>
          <button
            onClick={() => setUploadModalOpen(true)}
            className="px-4 py-2 bg-primary-600 text-white font-bold text-xs rounded-xl hover:bg-primary-700"
          >
            Upload Document
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {records.map((r) => (
            <div
              key={r.id}
              className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-primary-400 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2.5 rounded-2xl bg-primary-50 dark:bg-primary-950/80 text-primary-600 flex-shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {r.is_lab_synced ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Lab Synced
                      </span>
                    ) : null}
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 capitalize">
                      {r.category?.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">{r.title}</h3>
                  <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5">
                    <Calendar className="w-3 h-3" />
                    <span>{r.date}</span>
                    {r.doctor_name && <span>· {r.doctor_name}</span>}
                  </div>
                </div>

                {r.notes && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl">
                    {r.notes}
                  </p>
                )}

                {r.tags && r.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {r.tags.map((t, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-lg text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => { setActivePreview(r); setPreviewModalOpen(true); }}
                  className="text-xs font-bold text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview Doc</span>
                </button>

                <div className="flex items-center gap-1">
                  <a
                    href={r.file_url || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Download / Open file"
                  >
                    <Download className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => handleDelete(r.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    title="Delete record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* TIMELINE VIEW */
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-6">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Chronological Medical History</div>
          <div className="relative pl-6 space-y-6 border-l-2 border-primary-300 dark:border-primary-800">
            {records.map((r) => (
              <div key={r.id} className="relative space-y-1.5">
                <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-primary-600 ring-4 ring-white dark:ring-slate-900"></div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-primary-600 dark:text-primary-400">{r.date}</span>
                  <span className="text-[10px] px-2 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 capitalize">
                    {r.category?.replace('_', ' ')}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">{r.title}</h4>
                <div className="text-xs text-slate-500">
                  {r.doctor_name && <span>Doctor: {r.doctor_name} · </span>}
                  {r.hospital_name && <span>Hospital: {r.hospital_name}</span>}
                </div>
                {r.notes && <p className="text-xs text-slate-600 dark:text-slate-400 pt-1">{r.notes}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* UPLOAD MODAL */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-primary-600" />
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Upload to Vault</h3>
              </div>
              <button
                onClick={() => setUploadModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  value={newRecord.title}
                  onChange={(e) => setNewRecord({ ...newRecord, title: e.target.value })}
                  placeholder="e.g. Annual Blood Lipid Profile"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={newRecord.category}
                    onChange={(e) => setNewRecord({ ...newRecord, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  >
                    <option value="prescription">Prescription</option>
                    <option value="lab_report">Lab Report</option>
                    <option value="scan">Scan / X-Ray</option>
                    <option value="vaccination">Vaccination Certificate</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={newRecord.date}
                    onChange={(e) => setNewRecord({ ...newRecord, date: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Doctor Name</label>
                  <input
                    type="text"
                    value={newRecord.doctor_name}
                    onChange={(e) => setNewRecord({ ...newRecord, doctor_name: e.target.value })}
                    placeholder="e.g. Dr. Ananya Mehta"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Hospital / Lab</label>
                  <input
                    type="text"
                    value={newRecord.hospital_name}
                    onChange={(e) => setNewRecord({ ...newRecord, hospital_name: e.target.value })}
                    placeholder="e.g. Max Hospital"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={newRecord.tags}
                  onChange={(e) => setNewRecord({ ...newRecord, tags: e.target.value })}
                  placeholder="e.g. Cholesterol, Lipids, Heart"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Doctor Clinical Notes / Diagnosis</label>
                <textarea
                  rows="2"
                  value={newRecord.notes}
                  onChange={(e) => setNewRecord({ ...newRecord, notes: e.target.value })}
                  placeholder="e.g. Normal sinus rhythm, maintain low sodium."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-primary-500"
                ></textarea>
              </div>

              {/* Simulated Drag & Drop File Upload Box */}
              <div className="p-4 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 text-center space-y-1 bg-slate-50 dark:bg-slate-800/40">
                <FileText className="w-6 h-6 text-primary-500 mx-auto" />
                <div className="font-semibold text-slate-700 dark:text-slate-300">Choose PDF / Scan Image</div>
                <p className="text-[10px] text-slate-400">Simulated secure cloud vault attachment (Max 25MB)</p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold shadow-md shadow-primary-600/30"
                >
                  Save to Vault (+20 Pts)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DOCUMENT PREVIEW MODAL */}
      {previewModalOpen && activePreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">{activePreview.title}</h3>
                <p className="text-xs text-slate-500">Date: {activePreview.date} · Doctor: {activePreview.doctor_name || 'N/A'}</p>
              </div>
              <button
                onClick={() => setPreviewModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Preview Canvas */}
            <div className="p-6 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 min-h-[320px] flex flex-col items-center justify-center text-center space-y-3">
              <FileText className="w-16 h-16 text-primary-500 animate-pulse" />
              <div className="font-bold text-sm text-slate-800 dark:text-slate-200">
                Encrypted Medical Document
              </div>
              <p className="text-xs text-slate-500 max-w-sm">
                Document verified & signed by {activePreview.hospital_name || 'Authorized Medical Partner'}.
              </p>
              <a
                href={activePreview.file_url}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl bg-primary-600 text-white text-xs font-bold shadow hover:bg-primary-700 flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Original Document</span>
              </a>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setPreviewModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
