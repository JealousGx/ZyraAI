import { Student, UrgencyLevel, EnrollmentStatus } from '../types';
import { UrgencyBadge } from './UrgencyBadge';

interface Props {
  student: Student;
  urgencyLevel: UrgencyLevel;
  unreadMessageCount: number;
  summary: {
    totalTasks: number;
    todoTasks: number;
    overdueTasks: number;
    completedTasks: number;
  };
}

const ENROLLMENT_STYLE: Record<EnrollmentStatus, { label: string; bg: string; color: string }> = {
  at_risk: { label: 'At Risk', bg: '#fef2f2', color: '#dc2626' },
  active:  { label: 'Active',  bg: '#f0fdf4', color: '#16a34a' },
};

function initials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function StudentProfile({ student, urgencyLevel, unreadMessageCount, summary }: Props) {
  const enrollment = ENROLLMENT_STYLE[student.enrollmentStatus];

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
        <div style={avatarStyle}>{initials(student.name)}</div>

        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#0f172a' }}>{student.name}</h2>
            <UrgencyBadge level={urgencyLevel} />
            <span
              style={{
                display: 'inline-block',
                padding: '2px 10px',
                borderRadius: 999,
                background: enrollment.bg,
                color: enrollment.color,
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {enrollment.label}
            </span>
          </div>
          <div style={{ color: '#64748b', fontSize: 14, lineHeight: 1.7 }}>
            <span>Grade {student.grade}</span>
            <span style={divider}>·</span>
            <span>GPA {student.gpa.toFixed(1)}</span>
            <span style={divider}>·</span>
            <span>{student.email}</span>
          </div>
        </div>

        {unreadMessageCount > 0 && (
          <div style={messagesBubble}>
            <span style={{ fontSize: 20, fontWeight: 700 }}>{unreadMessageCount}</span>
            <span style={{ fontSize: 12, color: '#64748b' }}>unread</span>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginTop: 20 }}>
        <StatCard label="Total Tasks"  value={summary.totalTasks}    color="#6366f1" />
        <StatCard label="To Do"        value={summary.todoTasks}      color="#f97316" />
        <StatCard label="Overdue"      value={summary.overdueTasks}   color="#ef4444" />
        <StatCard label="Completed"    value={summary.completedTasks} color="#22c55e" />
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div
      style={{
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: 10,
        padding: '12px 16px',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 26, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{label}</div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e2e8f0',
  borderRadius: 14,
  padding: 24,
  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
};

const avatarStyle: React.CSSProperties = {
  width: 56,
  height: 56,
  borderRadius: '50%',
  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
  color: '#fff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 18,
  fontWeight: 700,
  flexShrink: 0,
};

const divider: React.CSSProperties = { margin: '0 6px', color: '#cbd5e1' };

const messagesBubble: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  background: '#eff6ff',
  border: '1px solid #bfdbfe',
  borderRadius: 12,
  padding: '10px 16px',
  minWidth: 72,
  color: '#1e40af',
};
