import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart, Calendar, MapPin, Clock, Gift, Mic, Camera, ChevronDown, ChevronUp,
  Check, X, Users, Utensils, Music, Upload, Play, Pause, Square, Send,
  Navigation, ExternalLink, Search, Megaphone, CreditCard, Copy, CheckCheck
} from 'lucide-react';
import api from '../../services/api';

const SECTIONS = ['home', 'timeline', 'rsvp', 'angpao', 'audio', 'media', 'map', 'seating'];

export default function GuestPortal() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    loadData();
  }, [token]);

  const loadData = async () => {
    try {
      const portalData = await api.getGuestPortal(token);
      setData(portalData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingScreen />;
  if (error) return <ErrorScreen message={error} />;
  if (!data) return null;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Hero Section */}
      <HeroSection wedding={data.wedding} guest={data.guest} />

      {/* Navigation Pills */}
      <NavPills active={activeSection} onChange={setActiveSection} />

      {/* Content Sections */}
      <div className="container-narrow" style={{ paddingBottom: 'var(--space-3xl)' }}>
        <AnimatePresence mode="wait">
          {activeSection === 'home' && <HomeSection key="home" wedding={data.wedding} announcements={data.announcements} />}
          {activeSection === 'timeline' && <TimelineSection key="timeline" events={data.events} />}
          {activeSection === 'rsvp' && <RsvpSection key="rsvp" events={data.events} rsvps={data.rsvps} token={token} guest={data.guest} onUpdate={loadData} />}
          {activeSection === 'angpao' && <AngPaoSection key="angpao" qrCodes={data.paymentQrCodes} />}
          {activeSection === 'audio' && <AudioSection key="audio" wedding={data.wedding} guest={data.guest} />}
          {activeSection === 'media' && <MediaSection key="media" wedding={data.wedding} guest={data.guest} />}
          {activeSection === 'map' && <MapSection key="map" events={data.events} />}
          {activeSection === 'seating' && <SeatingSection key="seating" guest={data.guest} tables={data.seatingTables} />}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ==================== Loading & Error ==================== */
function LoadingScreen() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
      <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>
        <Heart size={64} color="var(--color-rose-gold)" fill="var(--color-rose-gold)" />
      </motion.div>
    </div>
  );
}

function ErrorScreen({ message }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', textAlign: 'center', padding: 'var(--space-xl)' }}>
      <div>
        <Heart size={64} color="var(--color-gray-300)" style={{ marginBottom: 'var(--space-lg)' }} />
        <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 'var(--space-md)' }}>Invitation Not Found</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{message}</p>
      </div>
    </div>
  );
}

/* ==================== Hero ==================== */
function HeroSection({ wedding, guest }) {
  const weddingDateStr = wedding.weddingDate || null;
  const weddingDate = useMemo(() => weddingDateStr ? new Date(weddingDateStr) : null, [weddingDateStr]);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0 });

  useEffect(() => {
    if (!weddingDate) return;
    const update = () => {
      const now = new Date();
      const diff = weddingDate - now;
      if (diff <= 0) { setCountdown({ days: 0, hours: 0, mins: 0 }); return; }
      setCountdown({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        mins: Math.floor((diff % 3600000) / 60000),
      });
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [weddingDate]);

  return (
    <div style={{
      minHeight: '85vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(180deg, #FFF8F0 0%, #F7E7CE 40%, #FFF8F0 100%)',
      textAlign: 'center', padding: 'var(--space-2xl) var(--space-lg)', position: 'relative', overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: '10%', left: '5%', width: '200px', height: '200px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(183,110,121,0.06) 0%, transparent 70%)',
      }} />
      <div style={{
        position: 'absolute', bottom: '10%', right: '5%', width: '250px', height: '250px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(201,169,110,0.06) 0%, transparent 70%)',
      }} />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        <p style={{ fontFamily: 'var(--font-script)', fontSize: '1.25rem', color: 'var(--color-rose-gold)', marginBottom: 'var(--space-md)' }}>
          You are cordially invited to the wedding of
        </p>

        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 8vw, 3.5rem)', fontWeight: 700, lineHeight: 1.1, marginBottom: 'var(--space-md)' }}
        >
          <span className="gradient-text">{wedding.groomName || 'Groom'}</span>
          <span style={{ display: 'block', fontFamily: 'var(--font-script)', fontSize: '0.5em', color: 'var(--color-rose-gold)', margin: '0.3em 0' }}>&amp;</span>
          <span className="gradient-text">{wedding.brideName || 'Bride'}</span>
        </motion.h1>

        {weddingDate && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            style={{ fontSize: '1.125rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-xl)', fontFamily: 'var(--font-display)' }}
          >
            {weddingDate.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </motion.p>
        )}

        {wedding.venue && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
            style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <MapPin size={16} /> {wedding.venue}
          </motion.p>
        )}

        {/* Countdown */}
        {weddingDate && countdown.days > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            style={{ display: 'flex', gap: 'var(--space-lg)', justifyContent: 'center', marginTop: 'var(--space-2xl)' }}
          >
            {[
              { val: countdown.days, label: 'Days' },
              { val: countdown.hours, label: 'Hours' },
              { val: countdown.mins, label: 'Minutes' },
            ].map((item) => (
              <div key={item.label} className="glass-card" style={{ padding: 'var(--space-md) var(--space-lg)', textAlign: 'center', minWidth: '80px' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-rose-gold)' }}>{item.val}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.label}</div>
              </div>
            ))}
          </motion.div>
        )}

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}
          style={{ marginTop: 'var(--space-2xl)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          Welcome, <strong style={{ color: 'var(--accent)' }}>{guest.fullName}</strong>
        </motion.p>
      </motion.div>

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        style={{ position: 'absolute', bottom: '2rem' }}
      >
        <ChevronDown size={24} color="var(--text-muted)" />
      </motion.div>
    </div>
  );
}

/* ==================== Nav Pills ==================== */
function NavPills({ active, onChange }) {
  const labels = {
    home: { icon: Heart, label: 'Home' },
    timeline: { icon: Calendar, label: 'Schedule' },
    rsvp: { icon: Check, label: 'RSVP' },
    angpao: { icon: Gift, label: 'Gift' },
    audio: { icon: Mic, label: 'Audio' },
    media: { icon: Camera, label: 'Photos' },
    map: { icon: MapPin, label: 'Map' },
    seating: { icon: Users, label: 'Seating' },
  };

  return (
    <div style={{
      position: 'sticky', top: 0, zIndex: 50,
      background: 'rgba(255,248,240,0.9)', backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border-color)', padding: 'var(--space-sm) 0',
    }}>
      <div style={{
        display: 'flex', gap: 'var(--space-xs)', overflowX: 'auto',
        padding: '0 var(--space-md)', scrollbarWidth: 'none',
      }}>
        {SECTIONS.map((key) => {
          const { icon: Icon, label } = labels[key];
          const isActive = active === key;
          return (
            <button
              key={key}
              onClick={() => onChange(key)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
                padding: '8px 14px', borderRadius: 'var(--radius-lg)',
                border: 'none', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
                fontSize: '0.6875rem', fontWeight: 600, fontFamily: 'var(--font-body)',
                background: isActive ? 'linear-gradient(135deg, var(--color-rose-gold), var(--color-burgundy-light))' : 'transparent',
                color: isActive ? 'white' : 'var(--text-secondary)',
                transition: 'all var(--transition-base)',
              }}
            >
              <Icon size={18} />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== Home Section ==================== */
function HomeSection({ wedding, announcements }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      style={{ paddingTop: 'var(--space-2xl)' }}>

      {wedding.description && (
        <div className="glass-card" style={{ padding: 'var(--space-xl)', marginBottom: 'var(--space-xl)', textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.0625rem', lineHeight: 1.8, color: 'var(--text-secondary)', fontStyle: 'italic' }}>
            "{wedding.description}"
          </p>
        </div>
      )}

      {/* Announcements */}
      {announcements && announcements.length > 0 && (
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--space-lg)' }}>
            <Megaphone size={20} color="var(--color-rose-gold)" /> Announcements
          </h3>
          {announcements.map((a, i) => (
            <motion.div key={a.id || i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
              className="glass-card" style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-md)' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 'var(--space-xs)' }}>{a.title}</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>{a.message}</p>
              {a.sentAt && (
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 'var(--space-sm)' }}>
                  {new Date(a.sentAt).toLocaleString()}
                </p>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {!wedding.description && (!announcements || announcements.length === 0) && (
        <div style={{ textAlign: 'center', padding: 'var(--space-3xl) 0', color: 'var(--text-muted)' }}>
          <Heart size={48} style={{ marginBottom: 'var(--space-md)', opacity: 0.3 }} />
          <p>More details coming soon...</p>
        </div>
      )}
    </motion.div>
  );
}

/* ==================== Timeline ==================== */
function TimelineSection({ events }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} exit={{ opacity: 0 }}
      style={{ paddingTop: 'var(--space-2xl)' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', textAlign: 'center', marginBottom: 'var(--space-2xl)' }}>
        <span className="gradient-text">Wedding Schedule</span>
      </h2>

      <div style={{ position: 'relative', paddingLeft: '40px' }}>
        {/* Timeline line */}
        <div style={{
          position: 'absolute', left: '15px', top: 0, bottom: 0, width: '2px',
          background: 'linear-gradient(to bottom, var(--color-rose-gold), var(--color-champagne), var(--color-rose-gold))',
        }} />

        {events.map((event, i) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15 }}
            style={{ position: 'relative', marginBottom: 'var(--space-xl)' }}
          >
            {/* Timeline dot */}
            <div style={{
              position: 'absolute', left: '-33px', top: '20px',
              width: '12px', height: '12px', borderRadius: '50%',
              background: event.color || 'var(--color-rose-gold)',
              border: '3px solid var(--bg-primary)',
              boxShadow: `0 0 0 3px ${event.color || 'var(--color-rose-gold)'}33`,
            }} />

            <div className="glass-card" style={{ padding: 'var(--space-lg)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 'var(--space-sm)' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 600, fontFamily: 'var(--font-display)' }}>{event.name}</h3>
              </div>
              {event.description && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: 'var(--space-sm)' }}>{event.description}</p>
              )}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-md)', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                {event.startTime && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={14} />
                    {new Date(event.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {event.endTime && ` — ${new Date(event.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                  </span>
                )}
                {event.location && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MapPin size={14} /> {event.location}
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

/* ==================== RSVP ==================== */
function RsvpSection({ events, rsvps, token, guest, onUpdate }) {
  const [responses, setResponses] = useState({});
  const [dietary, setDietary] = useState(guest.dietaryRestrictions || '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const initial = {};
    if (rsvps && rsvps.length > 0) {
      rsvps.forEach((r) => {
        initial[r.eventId] = { status: r.status, plusOneCount: r.plusOneCount || 0 };
      });
    }
    setResponses(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const eventRsvps = Object.entries(responses).map(([eventId, data]) => ({
        eventId: parseInt(eventId),
        status: data.status,
        plusOneCount: data.plusOneCount || 0,
      }));

      await api.submitRsvp(token, { dietaryRestrictions: dietary, notes, eventRsvps });
      setSubmitted(true);
      setTimeout(() => onUpdate(), 1500);
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
        style={{ paddingTop: 'var(--space-3xl)', textAlign: 'center' }}>
        <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 0.5 }}>
          <CheckCheck size={64} color="var(--color-success)" />
        </motion.div>
        <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 'var(--space-lg)', fontSize: '1.5rem' }}>Thank You!</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-sm)' }}>Your response has been recorded.</p>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      style={{ paddingTop: 'var(--space-2xl)' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', textAlign: 'center', marginBottom: 'var(--space-md)' }}>
        <span className="gradient-text">RSVP</span>
      </h2>
      <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 'var(--space-2xl)', fontSize: '0.9375rem' }}>
        Please let us know which events you'll attend
      </p>

      {events.map((event, i) => {
        const response = responses[event.id] || { status: 'PENDING', plusOneCount: 0 };
        return (
          <motion.div key={event.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card" style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-lg)' }}>
            <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', marginBottom: 'var(--space-md)' }}>{event.name}</h4>
            {event.startTime && (
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={14} /> {new Date(event.startTime).toLocaleString()}
              </p>
            )}

            <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
              {['ATTENDING', 'DECLINED'].map((status) => (
                <button key={status} onClick={() =>
                  setResponses((prev) => ({ ...prev, [event.id]: { ...prev[event.id], status } }))
                } style={{
                  flex: 1, padding: 'var(--space-md)', borderRadius: 'var(--radius-md)',
                  border: `2px solid ${response.status === status
                    ? (status === 'ATTENDING' ? 'var(--color-success)' : 'var(--color-error)')
                    : 'var(--border-color)'}`,
                  background: response.status === status
                    ? (status === 'ATTENDING' ? 'rgba(76,175,80,0.08)' : 'rgba(244,67,54,0.08)')
                    : 'transparent',
                  color: response.status === status
                    ? (status === 'ATTENDING' ? 'var(--color-success)' : 'var(--color-error)')
                    : 'var(--text-secondary)',
                  cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem',
                  fontFamily: 'var(--font-body)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                  transition: 'all var(--transition-base)',
                }}>
                  {status === 'ATTENDING' ? <Check size={16} /> : <X size={16} />}
                  {status === 'ATTENDING' ? 'Accept' : 'Decline'}
                </button>
              ))}
            </div>

            {response.status === 'ATTENDING' && guest.plusOneAllowed && (
              <div style={{ marginTop: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                <label style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>Plus ones:</label>
                <input type="number" min="0" max="5" value={response.plusOneCount || 0}
                  onChange={(e) => setResponses((prev) => ({
                    ...prev, [event.id]: { ...prev[event.id], plusOneCount: parseInt(e.target.value) || 0 }
                  }))}
                  className="form-input" style={{ width: '80px', padding: '6px 10px', textAlign: 'center' }} />
              </div>
            )}
          </motion.div>
        );
      })}

      <div className="glass-card" style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-lg)' }}>
        <div className="form-group">
          <label className="form-label" htmlFor="rsvp-dietary">Dietary Restrictions</label>
          <input id="rsvp-dietary" type="text" className="form-input" placeholder="Vegetarian, allergies, etc."
            value={dietary} onChange={(e) => setDietary(e.target.value)} />
        </div>
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" htmlFor="rsvp-notes">Notes for the Couple</label>
          <textarea id="rsvp-notes" className="form-input" placeholder="Any message for the happy couple..."
            value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
        </div>
      </div>

      <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={handleSubmit} disabled={submitting}>
        {submitting ? 'Sending...' : 'Submit RSVP'}
        {!submitting && <Send size={18} />}
      </button>
    </motion.div>
  );
}

/* ==================== Ang Pao ==================== */
function AngPaoSection({ qrCodes }) {
  const [copied, setCopied] = useState(null);

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      style={{ paddingTop: 'var(--space-2xl)' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', textAlign: 'center', marginBottom: 'var(--space-md)' }}>
        <span className="gradient-text">Digital Ang Pao</span>
      </h2>
      <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 'var(--space-2xl)', fontSize: '0.9375rem' }}>
        Send your blessings digitally 🧧
      </p>

      {qrCodes && qrCodes.length > 0 ? qrCodes.map((qr, i) => (
        <motion.div key={qr.id || i} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }} className="glass-card"
          style={{ padding: 'var(--space-xl)', marginBottom: 'var(--space-lg)', textAlign: 'center' }}>

          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'linear-gradient(135deg, var(--color-rose-gold), var(--color-burgundy-light))',
            color: 'white', padding: '6px 16px', borderRadius: 'var(--radius-full)',
            fontSize: '0.8125rem', fontWeight: 600, marginBottom: 'var(--space-lg)',
          }}>
            <CreditCard size={16} /> {qr.bankName}
          </div>

          {qr.qrImageUrl && (
            <div style={{ marginBottom: 'var(--space-lg)' }}>
              <img src={qr.qrImageUrl} alt={`${qr.bankName} QR`}
                style={{ maxWidth: '250px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }} />
            </div>
          )}

          <p style={{ fontWeight: 600, fontSize: '1rem', marginBottom: 'var(--space-xs)' }}>{qr.accountName}</p>
          {qr.accountNumber && (
            <button onClick={() => copyToClipboard(qr.accountNumber, qr.id)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                background: 'rgba(183,110,121,0.08)', border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)', padding: '8px 16px', cursor: 'pointer',
                fontSize: '0.9375rem', fontFamily: 'monospace', color: 'var(--text-primary)',
                transition: 'all var(--transition-fast)',
              }}>
              {qr.accountNumber}
              {copied === qr.id ? <CheckCheck size={16} color="var(--color-success)" /> : <Copy size={16} color="var(--text-muted)" />}
            </button>
          )}
          {qr.description && <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', marginTop: 'var(--space-sm)' }}>{qr.description}</p>}
        </motion.div>
      )) : (
        <div style={{ textAlign: 'center', padding: 'var(--space-3xl) 0', color: 'var(--text-muted)' }}>
          <Gift size={48} style={{ marginBottom: 'var(--space-md)', opacity: 0.3 }} />
          <p>Payment details coming soon...</p>
        </div>
      )}
    </motion.div>
  );
}

/* ==================== Audio Guestbook ==================== */
function AudioSection({ wedding, guest }) {
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [duration, setDuration] = useState(0);
  const mediaRecorder = useRef(null);
  const chunks = useRef([]);
  const timerRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      chunks.current = [];

      mediaRecorder.current.ondataavailable = (e) => chunks.current.push(e.data);
      mediaRecorder.current.onstop = () => {
        const blob = new Blob(chunks.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };

      mediaRecorder.current.start();
      setRecording(true);
      setDuration(0);
      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
    } catch (err) {
      alert('Could not access microphone. Please allow microphone access.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
      mediaRecorder.current.stop();
    }
    setRecording(false);
    clearInterval(timerRef.current);
  };

  const uploadAudio = async () => {
    if (!audioBlob) return;
    setUploading(true);
    try {
      const file = new File([audioBlob], `guestbook-${Date.now()}.webm`, { type: 'audio/webm' });
      await api.uploadAudio(wedding.id, file, guest.fullName, guest.id, duration);
      setUploaded(true);
    } catch (err) {
      alert('Upload failed: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const reset = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setUploaded(false);
    setDuration(0);
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      style={{ paddingTop: 'var(--space-2xl)' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', textAlign: 'center', marginBottom: 'var(--space-md)' }}>
        <span className="gradient-text">Audio Guestbook</span>
      </h2>
      <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 'var(--space-2xl)', fontSize: '0.9375rem' }}>
        Leave a voice message for the couple 🎤
      </p>

      <div className="glass-card" style={{ padding: 'var(--space-2xl)', textAlign: 'center' }}>
        {uploaded ? (
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
            <CheckCheck size={48} color="var(--color-success)" style={{ marginBottom: 'var(--space-md)' }} />
            <p style={{ fontWeight: 600, marginBottom: 'var(--space-md)' }}>Message Sent!</p>
            <button className="btn btn-secondary" onClick={reset}>Record Another</button>
          </motion.div>
        ) : audioUrl ? (
          <div>
            <audio src={audioUrl} controls style={{ width: '100%', marginBottom: 'var(--space-lg)' }} />
            <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'center' }}>
              <button className="btn btn-ghost" onClick={reset}>Re-record</button>
              <button className="btn btn-primary" onClick={uploadAudio} disabled={uploading}>
                {uploading ? 'Uploading...' : 'Send Message'} {!uploading && <Send size={16} />}
              </button>
            </div>
          </div>
        ) : (
          <div>
            {recording && (
              <motion.div animate={{ opacity: [1, 0.4, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}
                style={{ marginBottom: 'var(--space-lg)' }}>
                <div style={{
                  width: '12px', height: '12px', borderRadius: '50%', background: 'var(--color-error)',
                  margin: '0 auto var(--space-sm)',
                }} />
                <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700 }}>{formatTime(duration)}</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Recording...</p>
              </motion.div>
            )}

            <button
              onClick={recording ? stopRecording : startRecording}
              style={{
                width: '80px', height: '80px', borderRadius: '50%', border: 'none', cursor: 'pointer',
                background: recording
                  ? 'linear-gradient(135deg, var(--color-error), #D32F2F)'
                  : 'linear-gradient(135deg, var(--color-rose-gold), var(--color-burgundy-light))',
                color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: recording ? '0 4px 20px rgba(244,67,54,0.3)' : '0 4px 20px rgba(183,110,121,0.3)',
                transition: 'all var(--transition-base)',
              }}
            >
              {recording ? <Square size={28} /> : <Mic size={28} />}
            </button>

            {!recording && (
              <p style={{ marginTop: 'var(--space-md)', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                Tap to start recording
              </p>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}

/* ==================== Media Hub ==================== */
function MediaSection({ wedding, guest }) {
  const [uploading, setUploading] = useState(false);
  const [uploadCount, setUploadCount] = useState(0);
  const fileInputRef = useRef(null);

  const handleFiles = async (files) => {
    setUploading(true);
    let count = 0;
    for (const file of files) {
      try {
        await api.uploadMedia(wedding.id, file, guest.fullName, guest.id);
        count++;
      } catch (err) {
        console.error('Upload failed:', err);
      }
    }
    setUploadCount((prev) => prev + count);
    setUploading(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFiles(Array.from(e.dataTransfer.files));
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      style={{ paddingTop: 'var(--space-2xl)' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', textAlign: 'center', marginBottom: 'var(--space-md)' }}>
        <span className="gradient-text">Photo & Video Hub</span>
      </h2>
      <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 'var(--space-2xl)', fontSize: '0.9375rem' }}>
        Share your captured moments 📸
      </p>

      <div
        className="glass-card"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileInputRef.current?.click()}
        style={{
          padding: 'var(--space-3xl)', textAlign: 'center', cursor: 'pointer',
          border: '2px dashed var(--border-color)', borderRadius: 'var(--radius-lg)',
          transition: 'all var(--transition-base)',
        }}
      >
        <input ref={fileInputRef} type="file" accept="image/*,video/*" multiple
          onChange={(e) => handleFiles(Array.from(e.target.files))}
          style={{ display: 'none' }} />

        {uploading ? (
          <div>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
              <Upload size={48} color="var(--color-rose-gold)" />
            </motion.div>
            <p style={{ marginTop: 'var(--space-md)', fontWeight: 600 }}>Uploading...</p>
          </div>
        ) : (
          <div>
            <Camera size={48} color="var(--color-rose-gold)" style={{ marginBottom: 'var(--space-md)' }} />
            <p style={{ fontWeight: 600, marginBottom: 'var(--space-xs)' }}>Tap to upload or drag & drop</p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>Photos and videos welcome</p>
          </div>
        )}
      </div>

      {uploadCount > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginTop: 'var(--space-lg)', color: 'var(--color-success)', fontWeight: 600 }}>
          ✓ {uploadCount} file{uploadCount !== 1 ? 's' : ''} uploaded successfully
        </motion.div>
      )}
    </motion.div>
  );
}

/* ==================== Map ==================== */
function MapSection({ events }) {
  const eventsWithLocation = events.filter((e) => e.latitude && e.longitude);

  useEffect(() => {
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
  }, []);

  const openInMaps = (lat, lng, name) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    window.open(url, '_blank');
  };

  const openGrab = (lat, lng) => {
    window.open(`https://grab.onelink.me/2695613898?af_dp=grab://open?screenType=BOOKING&dropOffLatitude=${lat}&dropOffLongitude=${lng}`, '_blank');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} exit={{ opacity: 0 }}
      style={{ paddingTop: 'var(--space-2xl)' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', textAlign: 'center', marginBottom: 'var(--space-2xl)' }}>
        <span className="gradient-text">Venue Map</span>
      </h2>

      {eventsWithLocation.length > 0 ? eventsWithLocation.map((event, i) => (
        <motion.div key={event.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }} className="glass-card"
          style={{ padding: 'var(--space-lg)', marginBottom: 'var(--space-lg)' }}>
          <h4 style={{ fontFamily: 'var(--font-display)', marginBottom: 'var(--space-sm)' }}>{event.name}</h4>
          {event.address && <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: 'var(--space-md)' }}>{event.address}</p>}

          {/* Embedded map */}
          <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', marginBottom: 'var(--space-md)', height: '250px', zIndex: 0, position: 'relative' }}>
            <MapContainer center={[event.latitude, event.longitude]} zoom={15} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
              <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
              <Marker position={[event.latitude, event.longitude]} />
            </MapContainer>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => openInMaps(event.latitude, event.longitude, event.name)}>
              <Navigation size={14} /> Google Maps
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => openGrab(event.latitude, event.longitude)}>
              <ExternalLink size={14} /> Grab Ride
            </button>
          </div>
        </motion.div>
      )) : (
        <div style={{ textAlign: 'center', padding: 'var(--space-3xl) 0', color: 'var(--text-muted)' }}>
          <MapPin size={48} style={{ opacity: 0.3, marginBottom: 'var(--space-md)' }} />
          <p>Venue locations will appear here once added</p>
        </div>
      )}
    </motion.div>
  );
}

/* ==================== Seating Finder ==================== */
function SeatingSection({ guest, tables }) {
  const [search, setSearch] = useState('');

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} exit={{ opacity: 0 }}
      style={{ paddingTop: 'var(--space-2xl)' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', textAlign: 'center', marginBottom: 'var(--space-2xl)' }}>
        <span className="gradient-text">Find Your Seat</span>
      </h2>

      {guest.tableNumber ? (
        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="glass-card"
          style={{ padding: 'var(--space-2xl)', textAlign: 'center' }}>
          <Users size={48} color="var(--color-rose-gold)" style={{ marginBottom: 'var(--space-md)' }} />
          <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)' }}>Your assigned table:</p>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, color: 'var(--color-rose-gold)' }}>
            {guest.tableNumber}
          </p>
        </motion.div>
      ) : (
        <div className="glass-card" style={{ padding: 'var(--space-xl)', textAlign: 'center' }}>
          <Users size={48} color="var(--text-muted)" style={{ marginBottom: 'var(--space-md)', opacity: 0.3 }} />
          <p style={{ color: 'var(--text-muted)' }}>Seating assignments will be shared closer to the date</p>
        </div>
      )}

      {tables && tables.length > 0 && (
        <div style={{ marginTop: 'var(--space-xl)' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem', marginBottom: 'var(--space-md)' }}>All Tables</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 'var(--space-md)' }}>
            {tables.map((table) => (
              <div key={table.id} className="glass-card" style={{ padding: 'var(--space-md)', textAlign: 'center' }}>
                <p style={{ fontWeight: 600, fontSize: '1rem' }}>{table.tableName}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Seats {table.capacity}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
