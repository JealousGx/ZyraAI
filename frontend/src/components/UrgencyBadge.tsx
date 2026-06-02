import { UrgencyLevel } from '../types';

const CONFIG: Record<UrgencyLevel, { label: string; bg: string; dot: string }> = {
  critical: { label: 'Critical', bg: '#fef2f2', dot: '#ef4444' },
  high:     { label: 'High',     bg: '#fff7ed', dot: '#f97316' },
  medium:   { label: 'Medium',   bg: '#fefce8', dot: '#eab308' },
  low:      { label: 'Low',      bg: '#f0fdf4', dot: '#22c55e' },
};

export function UrgencyBadge({ level }: { level: UrgencyLevel }) {
  const { label, bg, dot } = CONFIG[level];
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 10px',
        borderRadius: 999,
        background: bg,
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: '0.02em',
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: dot,
          flexShrink: 0,
          ...(level === 'critical' ? { animation: 'pulse 1.5s infinite' } : {}),
        }}
      />
      {label} Priority
    </span>
  );
}
