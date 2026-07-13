import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Heart, Utensils, Search } from 'lucide-react';
import { useWeddingStore } from '../../store/useStore';

export default function GuestMessages() {
  const { currentWedding, guests, fetchGuests } = useWeddingStore();
  const [search, setSearch] = useState('');
  const weddingId = currentWedding?.id;

  useEffect(() => {
    if (weddingId) fetchGuests(weddingId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingId]);

  const guestsWithNotes = guests.filter(g => 
    (g.notes && g.notes.trim() !== '') || 
    (g.dietaryRestrictions && g.dietaryRestrictions.trim() !== '')
  );

  const filtered = guestsWithNotes.filter(g => 
    g.fullName.toLowerCase().includes(search.toLowerCase()) ||
    (g.notes && g.notes.toLowerCase().includes(search.toLowerCase())) ||
    (g.dietaryRestrictions && g.dietaryRestrictions.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
          <span className="gradient-text">Guest Messages</span>
        </h2>
        
        <div style={{ position: 'relative', width: '300px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
          <input 
            type="text" 
            className="form-input" 
            style={{ paddingLeft: '36px' }}
            placeholder="Search messages or names..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-lg)' }}>
        {filtered.map((guest, i) => (
          <motion.div key={guest.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }} className="glass-card" style={{ padding: 'var(--space-xl)', display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--color-rose-gold), var(--color-burgundy-light))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
                {guest.fullName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{guest.fullName}</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{guest.groupName || 'Guest'}</p>
              </div>
            </div>

            {guest.notes && (
              <div style={{ background: 'var(--bg-secondary)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--color-rose-gold)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginBottom: 'var(--space-xs)', color: 'var(--color-rose-gold)' }}>
                  <MessageSquare size={14} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Message</span>
                </div>
                <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)' }}>"{guest.notes}"</p>
              </div>
            )}

            {guest.dietaryRestrictions && (
              <div style={{ background: 'var(--bg-secondary)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--color-gold)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginBottom: 'var(--space-xs)', color: 'var(--color-gold)' }}>
                  <Utensils size={14} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Dietary Notes</span>
                </div>
                <p style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)' }}>{guest.dietaryRestrictions}</p>
              </div>
            )}

          </motion.div>
        ))}
      </div>

      {guestsWithNotes.length === 0 && (
        <div style={{ textAlign: 'center', padding: 'var(--space-3xl) 0', color: 'var(--text-muted)' }}>
          <Heart size={48} style={{ opacity: 0.3, marginBottom: 'var(--space-md)' }} />
          <p>No messages or dietary notes from guests yet.</p>
        </div>
      )}
      
      {guestsWithNotes.length > 0 && filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: 'var(--space-3xl) 0', color: 'var(--text-muted)' }}>
          <Search size={48} style={{ opacity: 0.3, marginBottom: 'var(--space-md)' }} />
          <p>No messages found matching your search.</p>
        </div>
      )}
    </div>
  );
}
