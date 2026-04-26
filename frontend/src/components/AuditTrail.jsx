import { FileText, Cpu, Eye, CheckCircle } from 'lucide-react';

const DEFAULT_EVENTS = [
  { time: '14:02', icon: FileText, text: 'Lab results received from LabCorp' },
  { time: '14:05', icon: Cpu, text: 'AI processing initiated' },
  { time: '14:06', icon: Cpu, text: 'Multi-agent reasoning complete. Draft summary generated.' },
  { time: '14:08', icon: Eye, text: 'Dr. Aris (Resident) viewed details' },
];

export default function AuditTrail({ events = DEFAULT_EVENTS }) {
  return (
    <div className="bg-white rounded-lg border border-border p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-on-surface">Audit Trail</h3>
        <button className="text-xs text-on-surface-variant hover:text-on-surface">
          Filter
        </button>
      </div>

      <div className="space-y-0">
        {events.map((event, i) => {
          const Icon = event.icon || CheckCircle;
          return (
            <div key={i} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className="w-2 h-2 rounded-full bg-outline-variant mt-2 shrink-0" />
                {i < events.length - 1 && (
                  <div className="w-px flex-1 bg-border min-h-[24px]" />
                )}
              </div>
              <div className="pb-4">
                <p className="text-xs text-on-surface-variant font-medium">{event.time}</p>
                <div className="flex items-start gap-2 mt-1 bg-surface-container-low rounded px-3 py-2">
                  <Icon size={14} className="text-primary-container mt-0.5 shrink-0" />
                  <p className="text-xs text-on-surface leading-relaxed">{event.text}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
