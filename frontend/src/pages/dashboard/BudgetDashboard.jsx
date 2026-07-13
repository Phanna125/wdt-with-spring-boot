import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DollarSign, Plus, Edit2, Trash2, X, TrendingUp } from 'lucide-react';
import { useWeddingStore } from '../../store/useStore';

const CATEGORIES = ['Venue', 'Catering', 'Photography', 'Videography', 'Flowers', 'Music/DJ', 'Attire', 'Decor', 'Transportation', 'Favors', 'Stationery', 'Other'];
const PAID_STATUSES = ['UNPAID', 'DEPOSIT', 'PARTIAL', 'PAID'];

export default function BudgetDashboard() {
  const { currentWedding, budgetItems, fetchBudgetItems, createBudgetItem, updateBudgetItem, deleteBudgetItem, stats, fetchStats } = useWeddingStore();
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [filterCategory, setFilterCategory] = useState('');
  const weddingId = currentWedding?.id;

  useEffect(() => {
    if (weddingId) {
      fetchBudgetItems(weddingId);
      fetchStats(weddingId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingId]);

  const filtered = filterCategory
    ? budgetItems.filter((b) => b.category === filterCategory)
    : budgetItems;

  const totalEstimated = budgetItems.reduce((sum, b) => sum + (b.estimatedCost || 0), 0);
  const totalActual = budgetItems.reduce((sum, b) => sum + (b.actualCost || 0), 0);
  const budgetCap = currentWedding?.budgetCap || 0;

  const handleSave = async (data) => {
    if (editingItem) {
      await updateBudgetItem(currentWedding.id, editingItem.id, data);
    } else {
      await createBudgetItem(currentWedding.id, data);
    }
    setShowForm(false);
    setEditingItem(null);
    fetchStats(currentWedding.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this budget item?')) {
      await deleteBudgetItem(currentWedding.id, id);
      fetchStats(currentWedding.id);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PAID': return 'var(--color-success)';
      case 'PARTIAL': case 'DEPOSIT': return 'var(--color-warning)';
      default: return 'var(--color-error)';
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}><span className="gradient-text">Budget Tracker</span></h2>
        <button className="btn btn-primary" onClick={() => { setEditingItem(null); setShowForm(true); }}><Plus size={16} /> Add Expense</button>
      </div>

      {/* Budget Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
        <div className="glass-card stat-card">
          <div className="stat-value" style={{ color: 'var(--color-gold)' }}>${totalEstimated.toLocaleString()}</div>
          <div className="stat-label">Estimated Total</div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-value" style={{ color: totalActual > budgetCap && budgetCap > 0 ? 'var(--color-error)' : 'var(--color-success)' }}>
            ${totalActual.toLocaleString()}
          </div>
          <div className="stat-label">Actual Spent</div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-value" style={{ color: 'var(--color-rose-gold)' }}>${budgetCap.toLocaleString()}</div>
          <div className="stat-label">Budget Cap</div>
        </div>
        {stats?.perHeadCost > 0 && (
          <div className="glass-card stat-card">
            <div className="stat-value" style={{ color: 'var(--color-info)' }}>${stats.perHeadCost.toFixed(2)}</div>
            <div className="stat-label">Per Head</div>
          </div>
        )}
      </div>

      {/* Budget Progress */}
      {budgetCap > 0 && (
        <div className="glass-card" style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-xl)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-sm)' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Budget Usage</span>
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{((totalActual / budgetCap) * 100).toFixed(1)}%</span>
          </div>
          <div className="progress-bar" style={{ height: '12px' }}>
            <div className="progress-fill" style={{ width: `${Math.min((totalActual / budgetCap) * 100, 100)}%`, background: totalActual > budgetCap ? 'var(--color-error)' : undefined }} />
          </div>
        </div>
      )}

      {/* Filter */}
      <div style={{ marginBottom: 'var(--space-lg)' }}>
        <select className="form-input" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} style={{ maxWidth: '250px' }}>
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Budget Items Table */}
      {filtered.length > 0 && (
        <div className="glass-card" style={{ overflow: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Estimated</th>
                <th>Actual</th>
                <th>Contributor</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{item.description || item.vendorName || '—'}</div>
                    {item.vendorName && item.description && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.vendorName}</div>}
                  </td>
                  <td><span className="badge badge-info">{item.category}</span></td>
                  <td>${(item.estimatedCost || 0).toLocaleString()}</td>
                  <td style={{ fontWeight: 600 }}>${(item.actualCost || 0).toLocaleString()}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{item.contributor || '—'}</td>
                  <td><span style={{ color: getStatusColor(item.paidStatus), fontWeight: 600, fontSize: '0.8125rem' }}>{item.paidStatus}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => { setEditingItem(item); setShowForm(true); }}><Edit2 size={14} /></button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-error)' }} onClick={() => handleDelete(item.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: 'var(--space-3xl) 0', color: 'var(--text-muted)' }}>
          <DollarSign size={48} style={{ opacity: 0.3, marginBottom: 'var(--space-md)' }} />
          <p>No budget items yet</p>
        </div>
      )}

      <AnimatePresence>
        {showForm && <BudgetFormModal item={editingItem} onSave={handleSave} onClose={() => { setShowForm(false); setEditingItem(null); }} />}
      </AnimatePresence>
    </div>
  );
}

function BudgetFormModal({ item, onSave, onClose }) {
  const [form, setForm] = useState({
    category: item?.category || 'Other', description: item?.description || '', vendorName: item?.vendorName || '',
    estimatedCost: item?.estimatedCost || '', actualCost: item?.actualCost || '',
    paidStatus: item?.paidStatus || 'UNPAID', dueDate: item?.dueDate || '',
    contributor: item?.contributor || '', notes: item?.notes || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...form, estimatedCost: parseFloat(form.estimatedCost) || 0, actualCost: parseFloat(form.actualCost) || 0 });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 'var(--space-lg)' }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
        className="glass-card" style={{ width: '100%', maxWidth: '500px', padding: 'var(--space-2xl)', background: 'var(--bg-secondary)', maxHeight: '90vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-xl)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>{item ? 'Edit Expense' : 'Add Expense'}</h2>
          <button className="btn btn-icon btn-ghost" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Category</label>
            <select className="form-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select></div>
          <div className="form-group"><label className="form-label">Description</label>
            <input className="form-input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="form-group"><label className="form-label">Vendor Name</label>
            <input className="form-input" value={form.vendorName} onChange={(e) => setForm({ ...form, vendorName: e.target.value })} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            <div className="form-group"><label className="form-label">Estimated Cost ($)</label>
              <input className="form-input" type="number" step="0.01" value={form.estimatedCost} onChange={(e) => setForm({ ...form, estimatedCost: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">Actual Cost ($)</label>
              <input className="form-input" type="number" step="0.01" value={form.actualCost} onChange={(e) => setForm({ ...form, actualCost: e.target.value })} /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            <div className="form-group"><label className="form-label">Status</label>
              <select className="form-input" value={form.paidStatus} onChange={(e) => setForm({ ...form, paidStatus: e.target.value })}>
                {PAID_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select></div>
            <div className="form-group"><label className="form-label">Due Date</label>
              <input className="form-input" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></div>
          </div>
          <div className="form-group"><label className="form-label">Contributor (Who's Paying)</label>
            <input className="form-input" placeholder="Groom's Family, Bride's Parents..." value={form.contributor} onChange={(e) => setForm({ ...form, contributor: e.target.value })} /></div>
          <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{item ? 'Update' : 'Add Expense'}</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
