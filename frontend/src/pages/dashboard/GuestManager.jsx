import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Search, Edit2, Trash2, Link as LinkIcon, Copy, CheckCheck, X, UserPlus } from 'lucide-react';
import { useWeddingStore } from '../../store/useStore';

export default function GuestManager() {
  const { currentWedding, guests, fetchGuests, createGuest, updateGuest, deleteGuest } = useWeddingStore();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingGuest, setEditingGuest] = useState(null);
  const [copied, setCopied] = useState(null);
  const weddingId = currentWedding?.id;

  useEffect(() => {
    if (weddingId) fetchGuests(weddingId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingId]);

  const filtered = guests.filter((g) =>
    g.fullName.toLowerCase().includes(search.toLowerCase()) ||
    (g.groupName && g.groupName.toLowerCase().includes(search.toLowerCase()))
  );

  const handleSave = async (guestData) => {
    if (editingGuest) {
      await updateGuest(currentWedding.id, editingGuest.id, guestData);
    } else {
      await createGuest(currentWedding.id, guestData);
    }
    setShowForm(false);
    setEditingGuest(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Remove this guest?')) {
      await deleteGuest(currentWedding.id, id);
    }
  };

  const copyLink = (token) => {
    navigator.clipboard.writeText(`${window.location.origin}/invite/${token}`);
    setCopied(token);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
          <span className="gradient-text">Guest List</span>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontFamily: 'var(--font-body)', fontWeight: 400, marginLeft: 'var(--space-sm)' }}>
            ({guests.length} guests)
          </span>
        </h2>
        <button className="btn btn-primary" onClick={() => { setEditingGuest(null); setShowForm(true); }}>
          <UserPlus size={16} /> Add Guest
        </button>
      </div>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 'var(--space-xl)' }}>
        <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input className="form-input" placeholder="Search guests..." value={search}
          onChange={(e) => setSearch(e.target.value)} style={{ paddingLeft: '42px' }} />
      </div>

      {/* Guest Cards */}
      <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
        {filtered.map((guest, i) => (
          <motion.div key={guest.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }} className="glass-card"
            style={{ padding: 'var(--space-lg)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
            <div style={{ flex: 1, minWidth: '200px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: '4px' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 600 }}>{guest.fullName}</h4>
                {guest.groupName && <span className="badge badge-info">{guest.groupName}</span>}
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-lg)', fontSize: '0.8125rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                {guest.phone && <span>📱 {guest.phone}</span>}
                {guest.email && <span>✉️ {guest.email}</span>}
                {guest.tableNumber && <span>🪑 Table {guest.tableNumber}</span>}
                {guest.dietaryRestrictions && <span>🍽️ {guest.dietaryRestrictions}</span>}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-xs)', alignItems: 'center' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => copyLink(guest.accessToken)}
                title="Copy invite link">
                {copied === guest.accessToken ? <CheckCheck size={16} color="var(--color-success)" /> : <LinkIcon size={16} />}
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => { setEditingGuest(guest); setShowForm(true); }}>
                <Edit2 size={16} />
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(guest.id)}
                style={{ color: 'var(--color-error)' }}>
                <Trash2 size={16} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: 'var(--space-3xl) 0', color: 'var(--text-muted)' }}>
          <Users size={48} style={{ opacity: 0.3, marginBottom: 'var(--space-md)' }} />
          <p>{search ? 'No guests match your search' : 'No guests yet. Add your first guest!'}</p>
        </div>
      )}

      {/* Guest Form Modal */}
      <AnimatePresence>
        {showForm && (
          <GuestFormModal
            guest={editingGuest}
            onSave={handleSave}
            onClose={() => { setShowForm(false); setEditingGuest(null); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function GuestFormModal({ guest, onSave, onClose }) {
  const [form, setForm] = useState({
    fullName: guest?.fullName || '',
    phone: guest?.phone || '',
    email: guest?.email || '',
    groupName: guest?.groupName || '',
    tableNumber: guest?.tableNumber || '',
    dietaryRestrictions: guest?.dietaryRestrictions || '',
    plusOneAllowed: guest?.plusOneAllowed || false,
    notes: guest?.notes || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 'var(--space-lg)' }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
        className="glass-card" style={{ width: '100%', maxWidth: '500px', padding: 'var(--space-2xl)', background: 'var(--bg-secondary)', maxHeight: '90vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>
            {guest ? 'Edit Guest' : 'Add Guest'}
          </h2>
          <button className="btn btn-icon btn-ghost" onClick={onClose}><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input className="form-input" required value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            <div className="form-group">
              <label className="form-label">Group</label>
              <input className="form-input" placeholder="Family, Friends..." value={form.groupName}
                onChange={(e) => setForm({ ...form, groupName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Table #</label>
              <input className="form-input" value={form.tableNumber}
                onChange={(e) => setForm({ ...form, tableNumber: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Dietary Restrictions</label>
            <input className="form-input" value={form.dietaryRestrictions}
              onChange={(e) => setForm({ ...form, dietaryRestrictions: e.target.value })} />
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
            <input type="checkbox" id="plusOne" checked={form.plusOneAllowed}
              onChange={(e) => setForm({ ...form, plusOneAllowed: e.target.checked })} />
            <label htmlFor="plusOne" style={{ fontSize: '0.875rem' }}>Allow plus-one</label>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-input" rows={2} value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{guest ? 'Update' : 'Add Guest'}</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
