import { useState, useEffect } from 'react';
import { useWeddingStore } from '../../store/useStore';
import api from '../../services/api';
import { Banknote, TrendingUp, Search } from 'lucide-react';

export default function FinancialLedger() {
  const { currentWedding } = useWeddingStore();
  const [ledger, setLedger] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const weddingId = currentWedding?.id;

  useEffect(() => {
    if (weddingId) {
      fetchLedger();
    }
  }, [weddingId]);

  const fetchLedger = async () => {
    try {
      const data = await api.request(`/weddings/${weddingId}/ledger`);
      if (Array.isArray(data)) {
        setLedger(data);
      } else {
        setLedger([]);
      }
    } catch (err) {
      console.error(err);
      setLedger([]);
    }
  };

  const chongDaiTotal = ledger.filter(l => l.gift_type === 'CHONG_DAI').reduce((sum, l) => sum + l.amount, 0);
  const envelopeTotal = ledger.filter(l => l.gift_type === 'ENVELOPE').reduce((sum, l) => sum + l.amount, 0);

  const filteredLedger = ledger.filter(l => 
    l.guest_name && l.guest_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
          <span className="gradient-text">Financial Ledger & Reciprocity</span>
        </h2>
        <p style={{ color: 'var(--text-muted)' }}>Audit your social debts and manage untouchable capital vs. reception cash.</p>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-lg)', marginBottom: 'var(--space-xl)' }}>
        <div className="glass-card" style={{ padding: 'var(--space-xl)', borderLeft: '4px solid var(--color-success)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Evening Reception Cash (Envelopes)</p>
              <h3 style={{ fontSize: '2rem', fontWeight: 700, margin: 'var(--space-xs) 0' }}>${envelopeTotal.toFixed(2)}</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Use this immediately to pay vendors and caterers.</p>
            </div>
            <div style={{ padding: '12px', background: 'rgba(46,204,113,0.1)', borderRadius: '50%', color: 'var(--color-success)' }}>
              <Banknote size={24} />
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 'var(--space-xl)', borderLeft: '4px solid var(--color-rose-gold)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Morning Capital (Chong Dai)</p>
              <h3 style={{ fontSize: '2rem', fontWeight: 700, margin: 'var(--space-xs) 0' }}>${chongDaiTotal.toFixed(2)}</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Strictly preserved for the newlyweds' future.</p>
            </div>
            <div style={{ padding: '12px', background: 'rgba(183,110,121,0.1)', borderRadius: '50%', color: 'var(--color-rose-gold)' }}>
              <TrendingUp size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: 'var(--space-lg)', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontWeight: 600 }}>Social Debt Registry</h3>
          <div className="form-group" style={{ marginBottom: 0, position: 'relative', width: '300px' }}>
            <Search size={16} style={{ position: 'absolute', top: '10px', left: '12px', color: 'var(--text-muted)' }} />
            <input 
              className="form-input btn-sm" 
              style={{ paddingLeft: '36px' }} 
              placeholder="Search by guest name..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.02)', borderBottom: '1px solid var(--border-color)' }}>
                <th style={{ padding: 'var(--space-md) var(--space-lg)', fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Date & Time</th>
                <th style={{ padding: 'var(--space-md) var(--space-lg)', fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Guest Name</th>
                <th style={{ padding: 'var(--space-md) var(--space-lg)', fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Gift Type</th>
                <th style={{ padding: 'var(--space-md) var(--space-lg)', fontWeight: 600, fontSize: '0.8125rem', color: 'var(--text-muted)', textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {filteredLedger.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: 'var(--space-2xl)', textAlign: 'center', color: 'var(--text-muted)' }}>No ledger entries found.</td>
                </tr>
              ) : (
                filteredLedger.map((entry) => (
                  <tr key={entry.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: 'var(--space-md) var(--space-lg)', fontSize: '0.875rem' }}>
                      {new Date(entry.recorded_at).toLocaleString()}
                    </td>
                    <td style={{ padding: 'var(--space-md) var(--space-lg)', fontWeight: 500 }}>
                      {entry.guest_name || 'Anonymous'}
                    </td>
                    <td style={{ padding: 'var(--space-md) var(--space-lg)' }}>
                      <span className={`badge ${entry.gift_type === 'ENVELOPE' ? 'badge-success' : 'badge-warning'}`}>
                        {entry.gift_type}
                      </span>
                    </td>
                    <td style={{ padding: 'var(--space-md) var(--space-lg)', textAlign: 'right', fontWeight: 600, color: 'var(--text-primary)' }}>
                      ${entry.amount.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
