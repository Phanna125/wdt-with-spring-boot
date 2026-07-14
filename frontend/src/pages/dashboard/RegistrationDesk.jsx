import { useState, useEffect } from 'react';
import { useWeddingStore } from '../../store/useStore';
import api from '../../services/api';
import { Search, UserCheck, Users, Banknote } from 'lucide-react';

export default function RegistrationDesk() {
  const { currentWedding, guests, seatingTables, fetchGuests, fetchSeatingTables } = useWeddingStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGuest, setSelectedGuest] = useState(null);
  const [envelopeAmount, setEnvelopeAmount] = useState('');
  
  const weddingId = currentWedding?.id;

  useEffect(() => {
    if (weddingId) {
      fetchGuests(weddingId);
      fetchSeatingTables(weddingId);
      
      // Auto refresh every 5 seconds to keep heatmap live for multiple ushers
      const interval = setInterval(() => {
        fetchGuests(weddingId);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [weddingId, fetchGuests, fetchSeatingTables]);

  const handleCheckIn = async (e) => {
    e.preventDefault();
    if (!selectedGuest) return;

    // Find the best table (one that is filling up but not full)
    let assignedTable = null;
    
    // Sort tables by capacity filled, descending, but ignore full tables
    const tablesWithSpace = seatingTables
      .filter(t => t.tableName !== 'VIP' && t.tableName !== 'VIP Table') // Exclude VIP
      .map(t => {
        const checkedInGuests = guests.filter(g => g.tableNumber === t.tableName && g.checkedInAt);
        return { ...t, filled: checkedInGuests.length };
      })
      .filter(t => t.filled < t.capacity)
      .sort((a, b) => b.filled - a.filled);

    if (tablesWithSpace.length > 0) {
      assignedTable = tablesWithSpace[0].tableName;
    }

    try {
      // 1. Check in guest and assign table
      await api.request(`/weddings/${weddingId}/guests/${selectedGuest.id}/checkin`, {
        method: 'PATCH',
        body: JSON.stringify({ tableNumber: assignedTable })
      });

      // 2. Record Envelope Cash if provided
      if (envelopeAmount && parseFloat(envelopeAmount) > 0) {
        await api.request(`/weddings/${weddingId}/ledger`, {
          method: 'POST',
          body: JSON.stringify({
            guest_id: selectedGuest.id,
            guest_name: selectedGuest.fullName,
            amount: parseFloat(envelopeAmount),
            gift_type: 'ENVELOPE'
          })
        });
      }

      // Reset form and refresh
      setSelectedGuest(null);
      setSearchTerm('');
      setEnvelopeAmount('');
      fetchGuests(weddingId);

      if (assignedTable) {
        alert(`Checked in successfully! Please escort to: ${assignedTable}`);
      } else {
        alert(`Checked in successfully! No standard tables available.`);
      }

    } catch (error) {
      console.error('Checkin error:', error);
      alert('Error during check-in');
    }
  };

  const filteredGuests = guests.filter(g => 
    !g.checkedInAt && 
    (g.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (g.phone && g.phone.includes(searchTerm)))
  );

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
          <span className="gradient-text">Entrance Registration Desk</span>
        </h2>
        <p style={{ color: 'var(--text-muted)' }}>Check in guests, record envelopes, and funnel to open tables.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-xl)' }}>
        
        {/* Left Column: Check In */}
        <div className="glass-card" style={{ padding: 'var(--space-xl)' }}>
          <h3 style={{ fontWeight: 600, marginBottom: 'var(--space-md)' }}>Check In Guest</h3>
          
          <div className="form-group" style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', top: '12px', left: '12px', color: 'var(--text-muted)' }} />
            <input 
              className="form-input" 
              style={{ paddingLeft: '40px' }} 
              placeholder="Search by name or phone..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {searchTerm && !selectedGuest && (
            <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-md)' }}>
              {filteredGuests.map(g => (
                <div 
                  key={g.id} 
                  style={{ padding: 'var(--space-sm) var(--space-md)', cursor: 'pointer', borderBottom: '1px solid var(--border-color)' }}
                  onClick={() => { setSelectedGuest(g); setSearchTerm(''); }}
                >
                  <p style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{g.fullName}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{g.groupName || 'No Group'} {g.phone && `• ${g.phone}`}</p>
                </div>
              ))}
              {filteredGuests.length === 0 && <div style={{ padding: 'var(--space-md)', textAlign: 'center', color: 'var(--text-muted)' }}>No pending guests found</div>}
            </div>
          )}

          {selectedGuest && (
            <form onSubmit={handleCheckIn} style={{ background: 'rgba(183,110,121,0.05)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-rose-gold)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-md)' }}>
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '1.125rem' }}>{selectedGuest.fullName}</h4>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{selectedGuest.groupName}</p>
                </div>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelectedGuest(null)}>Cancel</button>
              </div>

              <div className="form-group">
                <label className="form-label">Envelope Cash ($) - Optional</label>
                <div style={{ position: 'relative' }}>
                  <Banknote size={18} style={{ position: 'absolute', top: '12px', left: '12px', color: 'var(--color-success)' }} />
                  <input 
                    type="number" 
                    className="form-input" 
                    style={{ paddingLeft: '40px' }} 
                    placeholder="e.g. 50" 
                    value={envelopeAmount}
                    onChange={(e) => setEnvelopeAmount(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 'var(--space-md)' }}>
                <UserCheck size={18} /> Confirm Check In
              </button>
            </form>
          )}
        </div>

        {/* Right Column: Live Heat Map */}
        <div className="glass-card" style={{ padding: 'var(--space-xl)' }}>
          <h3 style={{ fontWeight: 600, marginBottom: 'var(--space-sm)' }}>Live Seating Heat Map</h3>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 'var(--space-lg)' }}>
            System auto-funnels guests to tables with the highest fill rate to trigger catering courses faster.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            {seatingTables.map(table => {
              const tableGuests = guests.filter(g => g.tableNumber === table.tableName && g.checkedInAt);
              const filled = tableGuests.length;
              const fillPercentage = (filled / table.capacity) * 100;
              
              let statusColor = 'var(--text-muted)';
              if (fillPercentage === 100) statusColor = 'var(--color-success)';
              else if (fillPercentage > 50) statusColor = 'var(--color-warning)';
              else if (fillPercentage > 0) statusColor = 'var(--color-info)';

              return (
                <div key={table.id} style={{ padding: 'var(--space-md)', border: `1px solid ${statusColor}`, borderRadius: 'var(--radius-md)', background: fillPercentage === 100 ? 'rgba(46,204,113,0.1)' : 'transparent' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-xs)' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{table.tableName}</span>
                    <span style={{ fontSize: '0.8125rem', color: statusColor, fontWeight: 700 }}>{filled}/{table.capacity}</span>
                  </div>
                  <div className="progress-bar" style={{ height: '6px' }}>
                    <div className="progress-fill" style={{ width: `${fillPercentage}%`, background: statusColor }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
