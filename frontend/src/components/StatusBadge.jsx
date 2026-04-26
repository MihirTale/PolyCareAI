const STATUS_CONFIG = {
  urgent: {
    bg: 'bg-urgent-bg',
    text: 'text-urgent-text',
    label: 'URGENT',
    dot: 'bg-red-500',
  },
  attention: {
    bg: 'bg-attention-bg',
    text: 'text-attention-text',
    label: 'NEEDS ATTENTION',
    dot: 'bg-amber-500',
  },
  stable: {
    bg: 'bg-stable-bg',
    text: 'text-stable-text',
    label: 'STABLE',
    dot: 'bg-green-500',
  },
};

export default function StatusBadge({ status, className = '' }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.stable;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-bold tracking-wide ${config.bg} ${config.text} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}
