import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Megaphone, Plus, Trash2, Pin, Send } from 'lucide-react';
import { useWeddingStore } from '../../store/useStore';

export default function AnnouncementBoard() {
  const { currentWedding, announcements, fetchAnnouncements, createAnnouncement, deleteAnnouncement } = useWeddingStore();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const weddingId = currentWedding?.id;

  useEffect(() => {
    if (weddingId) fetchAnnouncements(weddingId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    setSending(true);
    try {
      await createAnnouncement(currentWedding.id, { title, message, channel: 'ALL' });
      setTitle('');
      setMessage('');
    } catch (err) {
      alert(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this announcement?')) {
      await deleteAnnouncement(currentWedding.id, id);
    }
  };

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: 'var(--space-xl)' }}>
        <span className="gradient-text">Announcement Board</span>
      </h2>

      {/* New Announcement Form */}
      <div className="glass-card" style={{ padding: 'var(--space-xl)', marginBottom: 'var(--space-2xl)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Megaphone size={18} color="var(--color-rose-gold)" /> Push New Announcement
        </h3>
        <form onSubmit={handleSend}>
          <div className="form-group">
            <input className="form-input" placeholder="Announcement title..." value={title}
              onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="form-group">
            <textarea className="form-input" placeholder="Write your message to guests..." rows={3}
              value={message} onChange={(e) => setMessage(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={sending}>
            {sending ? 'Sending...' : 'Push Announcement'} {!sending && <Send size={16} />}
          </button>
        </form>
      </div>

      {/* Announcement List */}
      <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
        {announcements.map((a, i) => (
          <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }} className="glass-card" style={{ padding: 'var(--space-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-xs)' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>{a.title}</h4>
                  {a.isPinned && <Pin size={14} color="var(--color-gold)" />}
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: 'var(--space-sm)' }}>{a.message}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {a.sentAt ? new Date(a.sentAt).toLocaleString() : 'Not sent yet'}
                  {a.channel && <span style={{ marginLeft: '8px' }}>• {a.channel}</span>}
                </p>
              </div>
              <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-error)' }}
                onClick={() => handleDelete(a.id)}>
                <Trash2 size={16} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {announcements.length === 0 && (
        <div style={{ textAlign: 'center', padding: 'var(--space-3xl) 0', color: 'var(--text-muted)' }}>
          <Megaphone size={48} style={{ opacity: 0.3, marginBottom: 'var(--space-md)' }} />
          <p>No announcements yet. Push your first update to guests!</p>
        </div>
      )}
    </div>
  );
}
