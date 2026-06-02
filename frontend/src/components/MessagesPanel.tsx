import { Message } from '../types';

interface Props {
  messages: Message[];
  unreadCount: number;
}

export function MessagesPanel({ messages, unreadCount }: Props) {
  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#0f172a' }}>Messages</h3>
        {unreadCount > 0 && (
          <span
            style={{
              background: '#ef4444',
              color: '#fff',
              borderRadius: 999,
              padding: '2px 10px',
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {unreadCount} unread
          </span>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {messages.map((msg) => (
          <MessageRow key={msg.id} message={msg} />
        ))}
      </div>
    </div>
  );
}

function MessageRow({ message }: { message: Message }) {
  const timeFormatted = new Date(message.receivedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      style={{
        display: 'flex',
        gap: 12,
        padding: '12px 14px',
        borderRadius: 10,
        background: message.read ? '#f8fafc' : '#eff6ff',
        border: `1px solid ${message.read ? '#e2e8f0' : '#bfdbfe'}`,
        position: 'relative',
      }}
    >
      {!message.read && (
        <div
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: '#3b82f6',
          }}
        />
      )}
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          background: message.read ? '#e2e8f0' : '#dbeafe',
          color: message.read ? '#64748b' : '#1d4ed8',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 13,
          fontWeight: 700,
          flexShrink: 0,
        }}
      >
        {message.from.charAt(0)}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 2 }}>
          <span style={{ fontSize: 13, fontWeight: message.read ? 500 : 700, color: '#0f172a' }}>
            {message.from}
          </span>
          <span style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>{timeFormatted}</span>
        </div>
        <div style={{ fontSize: 13, fontWeight: message.read ? 400 : 600, color: '#334155', marginBottom: 2 }}>
          {message.subject}
        </div>
        <div
          style={{
            fontSize: 12,
            color: '#64748b',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {message.preview}
        </div>
      </div>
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
