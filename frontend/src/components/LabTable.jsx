import { ArrowUp } from 'lucide-react';

export default function LabTable({ labs = [] }) {
  const grouped = {};
  labs.forEach((lab) => {
    const cat = lab.category || 'OTHER';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(lab);
  });

  return (
    <div className="space-y-5">
      {Object.entries(grouped).map(([category, items]) => (
        <div key={category}>
          <h4 className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">
            {category === 'CBC'
              ? 'Complete Blood Count (CBC)'
              : category === 'BMP'
                ? 'Basic Metabolic Panel (BMP)'
                : category === 'LFT'
                  ? 'Liver Function Tests (LFT)'
                  : category === 'LIPID'
                    ? 'Lipid Panel'
                    : category === 'URINALYSIS'
                      ? 'Urinalysis'
                      : category}
          </h4>
          <div className="bg-white rounded-lg border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-4 py-2 text-xs font-semibold text-on-surface-variant">Test</th>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-on-surface-variant">Result</th>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-on-surface-variant">Ref Range</th>
                  <th className="text-left px-4 py-2 text-xs font-semibold text-on-surface-variant">Unit</th>
                </tr>
              </thead>
              <tbody>
                {items.map((lab, i) => (
                  <tr
                    key={i}
                    className={`border-b border-border last:border-b-0 ${lab.is_abnormal ? 'bg-red-50/50' : ''}`}
                  >
                    <td className="px-4 py-2 text-sm font-medium text-on-surface">{lab.name}</td>
                    <td className="px-4 py-2 text-sm font-medium">
                      <span className={lab.is_abnormal ? 'text-error font-bold' : 'text-on-surface'}>
                        {lab.value}
                      </span>
                      {lab.is_abnormal && (
                        <ArrowUp size={12} className="inline ml-1 text-error" />
                      )}
                    </td>
                    <td className="px-4 py-2 text-sm text-on-surface-variant">{lab.ref_range}</td>
                    <td className="px-4 py-2 text-sm text-on-surface-variant">{lab.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
