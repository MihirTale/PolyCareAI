import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Upload, FileText, Keyboard } from 'lucide-react';
import { analyzeCase, createPatient } from '../services/api';

const TABS = [
  { id: 'manual', label: 'Manual Input', icon: Keyboard },
  { id: 'paste', label: 'Paste Report', icon: FileText },
  { id: 'upload', label: 'Upload File', icon: Upload },
];

export default function NewPatientModal({ onClose }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState('manual');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    patientName: '',
    patientAge: '',
    patientRoom: '',
    symptoms: '',
    rawText: '',
    wbc: '',
    rbc: '',
    hemoglobin: '',
    platelets: '',
    creatinine: '',
    bun: '',
    glucose: '',
    lactate: '',
    crp: '',
    nitrites: '',
    leukocyteEsterase: '',
  });

  const handleChange = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    try {
      let labs = {};
      if (tab === 'manual') {
        Object.entries(form).forEach(([k, v]) => {
          if (
            v &&
            !['patientName', 'patientAge', 'patientRoom', 'symptoms', 'rawText'].includes(k)
          ) {
            labs[k] = v;
          }
        });
      }

      const { id } = await createPatient({
        patient_name: form.patientName || 'New Patient',
        patient_age: form.patientAge,
        patient_room: form.patientRoom,
        symptoms: form.symptoms,
        raw_text: tab === 'paste' || tab === 'upload' ? form.rawText : '',
        labs: tab === 'manual' ? labs : null,
      });

      try {
        const result = await analyzeCase({
          patient_id: id,
          symptoms: form.symptoms,
          raw_text: tab === 'paste' || tab === 'upload' ? form.rawText : '',
          labs: tab === 'manual' ? labs : null,
        });
        navigate(`/patient/${id}`, { state: { analysisOverride: result } });
      } catch (analyzeErr) {
        const detail = analyzeErr.response?.data?.detail || '';
        if (detail.includes('GEMINI_API_KEY')) {
          setError('Analysis failed: GEMINI_API_KEY not configured in backend/.env');
        } else {
          navigate(`/patient/${id}`);
        }
      }
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-[var(--shadow-modal)] w-full max-w-2xl max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-lg font-semibold text-on-surface">New Patient Case</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-surface-container-low text-on-surface-variant"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-primary-container text-primary-container'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <t.icon size={15} />
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-5 space-y-4">
          {/* Patient info */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">Patient Name</label>
              <input
                value={form.patientName}
                onChange={handleChange('patientName')}
                placeholder="John Doe"
                className="w-full border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">Age</label>
              <input
                value={form.patientAge}
                onChange={handleChange('patientAge')}
                placeholder="65"
                className="w-full border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container/20"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">Room</label>
              <input
                value={form.patientRoom}
                onChange={handleChange('patientRoom')}
                placeholder="B-402"
                className="w-full border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant mb-1">Presenting Symptoms</label>
            <textarea
              value={form.symptoms}
              onChange={handleChange('symptoms')}
              placeholder="Acute onset fever, confusion, increased WBC count..."
              rows={2}
              className="w-full border border-border rounded-lg px-3 py-2 text-sm outline-none focus:border-primary-container resize-none"
            />
          </div>

          {tab === 'manual' && (
            <div>
              <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2">Lab Values</h3>
              <div className="grid grid-cols-3 gap-3">
                {[
                  ['wbc', 'WBC (x10^9/L)'],
                  ['rbc', 'RBC (x10^12/L)'],
                  ['hemoglobin', 'Hemoglobin (g/dL)'],
                  ['platelets', 'Platelets (x10^9/L)'],
                  ['creatinine', 'Creatinine (mg/dL)'],
                  ['bun', 'BUN (mg/dL)'],
                  ['glucose', 'Glucose (mg/dL)'],
                  ['lactate', 'Lactate (mmol/L)'],
                  ['crp', 'CRP (mg/L)'],
                  ['nitrites', 'Nitrites (+/-)'],
                  ['leukocyteEsterase', 'Leukocyte Esterase'],
                ].map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-xs text-on-surface-variant mb-1">{label}</label>
                    <input
                      value={form[key]}
                      onChange={handleChange(key)}
                      className="w-full border border-border rounded px-2.5 py-1.5 text-sm outline-none focus:border-primary-container"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'paste' && (
            <div>
              <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                Paste Raw Lab Report
              </label>
              <textarea
                value={form.rawText}
                onChange={handleChange('rawText')}
                placeholder="CBC: WBC 18.5 x10^9/L, RBC 4.2 x10^12/L..."
                rows={8}
                className="w-full border border-border rounded-lg px-3 py-2 text-sm font-mono outline-none focus:border-primary-container resize-none"
              />
            </div>
          )}

          {tab === 'upload' && (
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Upload size={32} className="mx-auto mb-3 text-outline" />
              <p className="text-sm text-on-surface-variant mb-2">
                Drag & drop a lab report file, or click to browse
              </p>
              <input
                type="file"
                accept=".txt,.csv,.json,.pdf"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) =>
                      setForm((f) => ({ ...f, rawText: ev.target.result }));
                    reader.readAsText(file);
                  }
                }}
                className="text-sm"
              />
            </div>
          )}

          {error && (
            <div className="bg-error-container text-urgent-text rounded-lg px-4 py-3 text-sm">
              {error}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 p-5 border-t border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-on-surface-variant border border-border rounded-lg hover:bg-surface-container-low"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-5 py-2 text-sm font-semibold text-white bg-primary-container rounded-lg hover:bg-primary transition-colors disabled:opacity-60"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analyzing...
              </span>
            ) : (
              'Run Analysis'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
