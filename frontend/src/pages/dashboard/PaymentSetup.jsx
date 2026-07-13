import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Plus, Edit2, Trash2, X, QrCode, Star } from 'lucide-react';
import { useWeddingStore } from '../../store/useStore';

export default function PaymentSetup() {
  const { currentWedding, paymentQrCodes, fetchPaymentQrCodes, createPaymentQrCode } = useWeddingStore();
  const [showForm, setShowForm] = useState(false);
  const weddingId = currentWedding?.id;

  useEffect(() => {
    if (weddingId) fetchPaymentQrCodes(weddingId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingId]);

  const handleSave = async (data) => {
    await createPaymentQrCode(currentWedding.id, data);
    setShowForm(false);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
          <span className="gradient-text">Ang Pao Payment Setup</span>
        </h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Add Payment Method
        </button>
      </div>

      <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-2xl)', fontSize: '0.9375rem' }}>
        Configure your banking QR codes for digital cash gifting. These will appear on the guest portal's Ang Pao section.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-lg)' }}>
        {paymentQrCodes.map((qr, i) => (
          <motion.div key={qr.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }} className="glass-card" style={{ padding: 'var(--space-xl)', textAlign: 'center' }}>

            {qr.isPrimary && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(201,169,110,0.15)',
                color: 'var(--color-gold)', padding: '4px 12px', borderRadius: 'var(--radius-full)',
                fontSize: '0.75rem', fontWeight: 600, marginBottom: 'var(--space-md)' }}>
                <Star size={12} fill="currentColor" /> Primary
              </div>
            )}

            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: 'linear-gradient(135deg, var(--color-rose-gold), var(--color-burgundy-light))',
              color: 'white', padding: '8px 20px', borderRadius: 'var(--radius-full)',
              fontSize: '0.875rem', fontWeight: 600, marginBottom: 'var(--space-lg)',
            }}>
              <CreditCard size={16} /> {qr.bankName}
            </div>

            {qr.qrImageUrl && (
              <div style={{ marginBottom: 'var(--space-lg)' }}>
                <img src={qr.qrImageUrl} alt={`${qr.bankName} QR`}
                  style={{ maxWidth: '200px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }} />
              </div>
            )}

            <p style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 'var(--space-xs)' }}>{qr.accountName}</p>
            {qr.accountNumber && (
              <p style={{ fontSize: '1rem', fontFamily: 'monospace', color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)' }}>{qr.accountNumber}</p>
            )}
            {qr.description && (
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{qr.description}</p>
            )}
          </motion.div>
        ))}
      </div>

      {paymentQrCodes.length === 0 && (
        <div style={{ textAlign: 'center', padding: 'var(--space-3xl) 0', color: 'var(--text-muted)' }}>
          <QrCode size={48} style={{ opacity: 0.3, marginBottom: 'var(--space-md)' }} />
          <p>No payment methods configured yet</p>
        </div>
      )}

      <AnimatePresence>
        {showForm && <PaymentFormModal onSave={handleSave} onClose={() => setShowForm(false)} />}
      </AnimatePresence>
    </div>
  );
}

function PaymentFormModal({ onSave, onClose }) {
  const [form, setForm] = useState({
    bankName: '', accountName: '', accountNumber: '', qrImageUrl: '', description: '', isPrimary: false,
  });

  const handleSubmit = (e) => { e.preventDefault(); onSave(form); };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 'var(--space-lg)' }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
        className="glass-card" style={{ width: '100%', maxWidth: '450px', padding: 'var(--space-2xl)', background: 'var(--bg-secondary)' }}
        onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-xl)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>Add Payment Method</h2>
          <button className="btn btn-icon btn-ghost" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Bank Name *</label>
            <input className="form-input" required placeholder="ABA, ACLEDA, Wing..." value={form.bankName}
              onChange={(e) => setForm({ ...form, bankName: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Account Holder Name *</label>
            <input className="form-input" required value={form.accountName}
              onChange={(e) => setForm({ ...form, accountName: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Account Number</label>
            <input className="form-input" value={form.accountNumber}
              onChange={(e) => setForm({ ...form, accountNumber: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">QR Code Image URL</label>
            <input className="form-input" placeholder="https://..." value={form.qrImageUrl}
              onChange={(e) => setForm({ ...form, qrImageUrl: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Description</label>
            <input className="form-input" placeholder="Preferred payment method" value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
            <input type="checkbox" id="isPrimary" checked={form.isPrimary}
              onChange={(e) => setForm({ ...form, isPrimary: e.target.checked })} />
            <label htmlFor="isPrimary" style={{ fontSize: '0.875rem' }}>Set as primary payment method</label>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add Method</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
