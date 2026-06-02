import { useStudentStore } from './store/useStudentStore';
import { useActionCenter, useUpdateTaskStatus } from './hooks/useActionCenter';
import { useSSE } from './hooks/useSSE';
import { StudentProfile } from './components/StudentProfile';
import { TaskList } from './components/TaskList';
import { MessagesPanel } from './components/MessagesPanel';
import { TaskStatus } from './types';

const STUDENT_OPTIONS = [
  { id: 'stu_001', label: 'Maya Patel' },
  { id: 'stu_002', label: 'Jordan Lee' },
  { id: 'stu_003', label: 'Carlos Rivera' },
];

export default function App() {
  const { selectedStudentId, setSelectedStudentId, sseConnected } = useStudentStore();

  const { data, isLoading, isError, error } = useActionCenter(selectedStudentId);
  const { mutate: updateTask, isPending, variables } = useUpdateTaskStatus(selectedStudentId);

  useSSE(selectedStudentId);

  function handleStatusChange(taskId: string, status: TaskStatus) {
    updateTask({ taskId, status });
  }

  const updatingTaskId = isPending && variables ? variables.taskId : null;

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: 'system-ui, sans-serif' }}>
      <header style={headerStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={logoStyle}>
            <span style={{ color: '#fff', fontSize: 16, fontWeight: 700 }}>Z</span>
          </div>
          <span style={{ fontWeight: 700, fontSize: 16, color: '#0f172a' }}>Zyra</span>
          <span style={{ color: '#cbd5e1', margin: '0 4px' }}>·</span>
          <span style={{ fontSize: 14, color: '#64748b' }}>Action Center</span>
          {sseConnected && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#16a34a', marginLeft: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
              Live
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <label style={{ fontSize: 13, color: '#64748b' }}>Student:</label>
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            style={selectStyle}
          >
            {STUDENT_OPTIONS.map((s) => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </div>
      </header>

      <main style={{ maxWidth: 960, margin: '0 auto', padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {isLoading && (
          <div style={centerStyle}>
            <div style={spinnerStyle} />
            <p style={{ color: '#64748b', marginTop: 12, fontSize: 14 }}>Loading student data...</p>
          </div>
        )}

        {isError && (
          <div style={errorStyle}>
            <strong>Error:</strong> {error.message}
          </div>
        )}

        {!isLoading && !isError && data && (
          <>
            <StudentProfile
              student={data.student}
              urgencyLevel={data.urgencyLevel}
              unreadMessageCount={data.unreadMessageCount}
              summary={data.summary}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20, alignItems: 'start' }}>
              <TaskList
                tasks={data.tasks}
                onStatusChange={handleStatusChange}
                updatingTaskId={updatingTaskId}
              />
              <MessagesPanel messages={data.messages} unreadCount={data.unreadMessageCount} />
            </div>
          </>
        )}
      </main>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
        * { box-sizing: border-box; }
        body { margin: 0; }
      `}</style>
    </div>
  );
}

const headerStyle: React.CSSProperties = {
  background: '#fff',
  borderBottom: '1px solid #e2e8f0',
  padding: '0 24px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  height: 60,
  position: 'sticky',
  top: 0,
  zIndex: 10,
};

const logoStyle: React.CSSProperties = {
  width: 32,
  height: 32,
  borderRadius: 8,
  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const selectStyle: React.CSSProperties = {
  padding: '6px 10px',
  borderRadius: 8,
  border: '1px solid #e2e8f0',
  fontSize: 13,
  color: '#334155',
  background: '#f8fafc',
  cursor: 'pointer',
};

const centerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '80px 0',
};

const spinnerStyle: React.CSSProperties = {
  width: 40,
  height: 40,
  border: '3px solid #e2e8f0',
  borderTop: '3px solid #6366f1',
  borderRadius: '50%',
  animation: 'spin 0.8s linear infinite',
};

const errorStyle: React.CSSProperties = {
  background: '#fef2f2',
  border: '1px solid #fecaca',
  borderRadius: 12,
  padding: '20px 24px',
  color: '#dc2626',
  fontSize: 14,
};
