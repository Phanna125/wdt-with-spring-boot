import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, Home, Users, Calendar, DollarSign, LayoutGrid, Megaphone,
  Image, CreditCard, LogOut, Menu, X, ChevronDown, Plus, Settings, MessageSquare,
  ClipboardCheck, BookOpenText
} from 'lucide-react';

import { useAuthStore, useWeddingStore } from '../../store/useStore';

const navItems = [
  { path: '/dashboard', icon: Home, label: 'Overview', end: true },
  { path: '/dashboard/guests', icon: Users, label: 'Guests' },
  { path: '/dashboard/messages', icon: MessageSquare, label: 'Messages' },
  { path: '/dashboard/events', icon: Calendar, label: 'Events' },
  { path: '/dashboard/budget', icon: DollarSign, label: 'Budget' },
  { path: '/dashboard/seating', icon: LayoutGrid, label: 'Seating' },
  { path: '/dashboard/registration-desk', icon: ClipboardCheck, label: 'Registration Desk' },
  { path: '/dashboard/ledger', icon: BookOpenText, label: 'Financial Ledger' },
  { path: '/dashboard/announcements', icon: Megaphone, label: 'Announcements' },
  { path: '/dashboard/media', icon: Image, label: 'Media' },
  { path: '/dashboard/payments', icon: CreditCard, label: 'Payments' },
];

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showWeddingModal, setShowWeddingModal] = useState(false);
  const { user, logout } = useAuthStore();
  const { weddings, currentWedding, fetchWeddings, fetchWedding, createWedding } = useWeddingStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchWeddings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (weddings.length > 0 && !currentWedding) {
      fetchWedding(weddings[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddings.length]);

  const handleCreateWedding = async (weddingData) => {
    const created = await createWedding(weddingData);
    await fetchWedding(created.id);
    setShowWeddingModal(false);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Sidebar */}
      <aside style={{
        width: '260px', background: 'var(--bg-secondary)', borderRight: '1px solid var(--border-color)',
        display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: sidebarOpen ? 0 : '-260px',
        height: '100vh', zIndex: 100, transition: 'left var(--transition-base)',
      }}
        className="dashboard-sidebar"
      >
        {/* Logo */}
        <div style={{ padding: 'var(--space-xl)', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
            <Heart size={24} color="var(--color-rose-gold)" fill="var(--color-rose-gold)" />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', fontWeight: 700 }}>
              <span className="gradient-text">WedPlan</span>
            </span>
          </div>
        </div>

        {/* Wedding Selector */}
        {currentWedding && (
          <div style={{ padding: 'var(--space-md) var(--space-lg)', borderBottom: '1px solid var(--border-color)' }}>
            <p style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 'var(--space-xs)' }}>
              Current Wedding
            </p>
            <p style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--text-primary)' }}>{currentWedding.title}</p>
          </div>
        )}

        {/* Nav Links */}
        <nav style={{ flex: 1, padding: 'var(--space-md) var(--space-sm)', overflowY: 'auto' }}>
          {navItems.map(({ path, icon: Icon, label, end }) => (
            <NavLink key={path} to={path} end={end}
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 'var(--space-sm)',
                padding: '10px 16px', borderRadius: 'var(--radius-md)',
                marginBottom: '2px', textDecoration: 'none', fontSize: '0.9375rem',
                fontWeight: isActive ? 600 : 400,
                color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                background: isActive ? 'rgba(183,110,121,0.08)' : 'transparent',
                transition: 'all var(--transition-fast)',
              })}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User / Logout */}
        <div style={{ padding: 'var(--space-lg)', borderTop: '1px solid var(--border-color)' }}>
          <p style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: 'var(--space-sm)' }}>{user?.fullName}</p>
          <button className="btn btn-ghost btn-sm" onClick={logout} style={{ width: '100%', justifyContent: 'flex-start' }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 99 }} />
      )}

      {/* Main Content */}
      <main style={{ flex: 1, marginLeft: 0, minHeight: '100vh' }}>
        {/* Top Bar */}
        <header style={{
          position: 'sticky', top: 0, zIndex: 50,
          background: 'rgba(255,248,240,0.9)', backdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--border-color)',
          padding: 'var(--space-md) var(--space-lg)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
            <button className="btn btn-icon btn-ghost" onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 600 }}>
              {currentWedding?.title || 'Dashboard'}
            </h1>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            {weddings.length === 0 && (
              <button className="btn btn-primary btn-sm" onClick={() => setShowWeddingModal(true)}>
                <Plus size={16} /> New Wedding
              </button>
            )}
          </div>
        </header>

        {/* Page Content */}
        <div style={{ padding: 'var(--space-xl) var(--space-lg)', maxWidth: '1100px', margin: '0 auto' }}>
          {currentWedding ? (
            <Outlet />
          ) : (
            <EmptyState onCreateWedding={() => setShowWeddingModal(true)} />
          )}
        </div>
      </main>

      {/* Create Wedding Modal */}
      <AnimatePresence>
        {showWeddingModal && (
          <CreateWeddingModal onClose={() => setShowWeddingModal(false)} onCreate={handleCreateWedding} />
        )}
      </AnimatePresence>

      <style>{`
        @media (min-width: 1024px) {
          .dashboard-sidebar { left: 0 !important; }
          main { margin-left: 260px !important; }
        }
      `}</style>
    </div>
  );
}

function EmptyState({ onCreateWedding }) {
  return (
    <div style={{ textAlign: 'center', padding: 'var(--space-3xl) 0' }}>
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
        <Heart size={80} color="var(--color-rose-gold-light)" style={{ marginBottom: 'var(--space-xl)' }} />
      </motion.div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: 'var(--space-md)' }}>
        Welcome to <span className="gradient-text">WedPlan</span>
      </h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-xl)', maxWidth: '400px', margin: '0 auto var(--space-xl)' }}>
        Create your first wedding to start planning the perfect day.
      </p>
      <button className="btn btn-primary btn-lg" onClick={onCreateWedding}>
        <Plus size={20} /> Create Wedding
      </button>
    </div>
  );
}

function CreateWeddingModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ title: '', groomName: '', brideName: '', weddingDate: '', venue: '', budgetCap: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    onCreate({ ...form, budgetCap: form.budgetCap ? parseFloat(form.budgetCap) : 0 });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 'var(--space-lg)' }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
        className="glass-card" style={{ width: '100%', maxWidth: '500px', padding: 'var(--space-2xl)', background: 'var(--bg-secondary)' }}
        onClick={(e) => e.stopPropagation()}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: 'var(--space-xl)' }}>
          <span className="gradient-text">Create Your Wedding</span>
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Wedding Title</label>
            <input className="form-input" placeholder="Our Dream Wedding" required
              value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            <div className="form-group">
              <label className="form-label">Groom's Name</label>
              <input className="form-input" placeholder="Groom" value={form.groomName}
                onChange={(e) => setForm({ ...form, groomName: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Bride's Name</label>
              <input className="form-input" placeholder="Bride" value={form.brideName}
                onChange={(e) => setForm({ ...form, brideName: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Wedding Date</label>
            <input type="date" className="form-input" value={form.weddingDate}
              onChange={(e) => setForm({ ...form, weddingDate: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Venue</label>
            <input className="form-input" placeholder="Venue name" value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Budget Cap ($)</label>
            <input type="number" className="form-input" placeholder="10000" value={form.budgetCap}
              onChange={(e) => setForm({ ...form, budgetCap: e.target.value })} />
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end', marginTop: 'var(--space-xl)' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Wedding</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
