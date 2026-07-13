import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Calendar, DollarSign, Image, Mic, TrendingUp, TrendingDown, Clock, CheckCircle2, ChevronRight } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { useWeddingStore } from '../../store/useStore';

export default function DashboardHome() {
  const { currentWedding, stats, fetchStats } = useWeddingStore();
  const weddingId = currentWedding?.id;

  useEffect(() => {
    if (weddingId) fetchStats(weddingId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingId]);

  if (!stats) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-lg)' }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton" style={{ height: '120px', borderRadius: 'var(--radius-lg)' }} />
        ))}
      </div>
    );
  }

  const statCards = [
    { label: 'Total Guests', value: stats.totalGuests, icon: Users, color: 'var(--color-rose-gold)' },
    { label: 'Attending', value: stats.totalAttending, icon: TrendingUp, color: 'var(--color-success)' },
    { label: 'Declined', value: stats.totalDeclined, icon: TrendingDown, color: 'var(--color-error)' },
    { label: 'Pending', value: stats.totalPending, icon: Clock, color: 'var(--color-warning)' },
  ];

  const budgetPercent = stats.budgetCap > 0
    ? Math.min((stats.totalActualSpent / stats.budgetCap) * 100, 100)
    : 0;

  const COLORS = ['#4CAF50', '#F44336', '#FF9800'];
  const rsvpData = [
    { name: 'Attending', value: stats.totalAttending },
    { name: 'Declined', value: stats.totalDeclined },
    { name: 'Pending', value: stats.totalPending },
  ];

  const hasOnboarding = stats.totalGuests === 0 || !stats.eventStats || stats.eventStats.length === 0;

  return (
    <div>
      <motion.h2 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: 'var(--space-xl)' }}>
        <span className="gradient-text">Wedding Overview</span>
      </motion.h2>

      {hasOnboarding && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card" style={{ padding: 'var(--space-xl)', marginBottom: 'var(--space-2xl)', border: '1.5px solid var(--accent)' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: 'var(--space-md)' }}>Getting Started Checklist</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-lg)' }}>Welcome to your luxury wedding dashboard! Complete these steps to get your wedding set up.</p>
          <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
              {(!stats.eventStats || stats.eventStats.length === 0) ? <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '2px solid var(--text-muted)' }} /> : <CheckCircle2 size={24} color="var(--color-success)" />}
              <span style={{ flex: 1, fontWeight: 500 }}>Create your first Event</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
              {stats.totalGuests === 0 ? <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '2px solid var(--text-muted)' }} /> : <CheckCircle2 size={24} color="var(--color-success)" />}
              <span style={{ flex: 1, fontWeight: 500 }}>Add your first Guest</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
              {stats.budgetCap === 0 ? <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '2px solid var(--text-muted)' }} /> : <CheckCircle2 size={24} color="var(--color-success)" />}
              <span style={{ flex: 1, fontWeight: 500 }}>Set your Budget Cap</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
        {statCards.map((card, i) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }} className="glass-card stat-card">
            <card.icon size={24} color={card.color} style={{ marginBottom: 'var(--space-sm)' }} />
            <div className="stat-value" style={{ color: card.color }}>{card.value}</div>
            <div className="stat-label">{card.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Budget Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass-card" style={{ padding: 'var(--space-xl)' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <DollarSign size={20} color="var(--color-gold)" /> Budget Summary
          </h3>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-md)' }}>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Spent</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>${(stats.totalActualSpent || 0).toLocaleString()}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Budget Cap</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>${(stats.budgetCap || 0).toLocaleString()}</p>
            </div>
          </div>

          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${budgetPercent}%` }} />
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 'var(--space-xs)', textAlign: 'right' }}>
            {budgetPercent.toFixed(1)}% used
          </p>

          {stats.perHeadCost > 0 && (
            <div style={{ marginTop: 'var(--space-lg)', padding: 'var(--space-md)', background: 'rgba(183,110,121,0.05)', borderRadius: 'var(--radius-md)' }}>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                Per-head cost: <strong style={{ color: 'var(--accent)' }}>${stats.perHeadCost.toFixed(2)}</strong>
                <span style={{ marginLeft: '8px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  ({stats.totalAttending + stats.totalPlusOnes} attending)
                </span>
              </p>
            </div>
          )}
        </motion.div>

        {/* Who-Paid-What */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="glass-card" style={{ padding: 'var(--space-xl)' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', marginBottom: 'var(--space-lg)' }}>
            Who Paid What
          </h3>

          {stats.contributorTotals && Object.keys(stats.contributorTotals).length > 0 ? (
            Object.entries(stats.contributorTotals).map(([contributor, amount]) => {
              const percent = stats.totalActualSpent > 0 ? (amount / stats.totalActualSpent) * 100 : 0;
              return (
                <div key={contributor} style={{ marginBottom: 'var(--space-md)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{contributor}</span>
                    <span style={{ fontSize: '0.875rem', color: 'var(--accent)', fontWeight: 600 }}>${amount.toLocaleString()}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })
          ) : (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Add contributors to budget items to see the breakdown
            </p>
          )}
        </motion.div>
      </div>

      {/* Event RSVP Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
        
        {stats.totalGuests > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
            className="glass-card" style={{ padding: 'var(--space-xl)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', marginBottom: 'var(--space-lg)', alignSelf: 'flex-start' }}>
              Overall RSVP Status
            </h3>
            <div style={{ width: '100%', height: '250px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={rsvpData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {rsvpData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: 'flex', gap: 'var(--space-lg)', flexWrap: 'wrap', justifyContent: 'center' }}>
              {rsvpData.map((d, i) => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: COLORS[i] }} />
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{d.name} ({d.value})</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {stats.eventStats && stats.eventStats.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
            className="glass-card" style={{ padding: 'var(--space-xl)' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={20} color="var(--color-rose-gold)" /> Event Breakdowns
            </h3>

            <table className="data-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Attending</th>
                  <th>Declined</th>
                  <th>Pending</th>
                </tr>
              </thead>
              <tbody>
                {stats.eventStats.map((event) => (
                  <tr key={event.eventId}>
                    <td style={{ fontWeight: 500 }}>{event.eventName}</td>
                    <td style={{ color: 'var(--color-success)', fontWeight: 600 }}>{event.attending}</td>
                    <td style={{ color: 'var(--color-error)' }}>{event.declined}</td>
                    <td style={{ color: 'var(--color-warning)' }}>{event.pending}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </div>

      {/* Quick Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)', marginTop: 'var(--space-2xl)' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          className="glass-card stat-card">
          <Image size={24} color="var(--color-gold)" style={{ marginBottom: 'var(--space-sm)' }} />
          <div className="stat-value">{stats.mediaCount || 0}</div>
          <div className="stat-label">Photos/Videos</div>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
          className="glass-card stat-card">
          <Mic size={24} color="var(--color-sage)" style={{ marginBottom: 'var(--space-sm)' }} />
          <div className="stat-value">{stats.audioCount || 0}</div>
          <div className="stat-label">Voice Messages</div>
        </motion.div>
      </div>
    </div>
  );
}
