import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Plus, Edit2, Trash2, Clock, MapPin, X } from 'lucide-react';
import { useWeddingStore } from '../../store/useStore';

export default function EventManager() {
  const { currentWedding, events, fetchEvents, createEvent, updateEvent, deleteEvent } = useWeddingStore();
  const [showForm, setShowForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const weddingId = currentWedding?.id;

  useEffect(() => {
    if (weddingId) fetchEvents(weddingId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingId]);

  const handleSave = async (eventData) => {
    if (editingEvent) {
      await updateEvent(currentWedding.id, editingEvent.id, eventData);
    } else {
      await createEvent(currentWedding.id, eventData);
    }
    setShowForm(false);
    setEditingEvent(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this event?')) await deleteEvent(currentWedding.id, id);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
          <span className="gradient-text">Event Schedule</span>
        </h2>
        <button className="btn btn-primary" onClick={() => { setEditingEvent(null); setShowForm(true); }}>
          <Plus size={16} /> Add Event
        </button>
      </div>

      <div style={{ display: 'grid', gap: 'var(--space-lg)' }}>
        {events.map((event, i) => (
          <motion.div key={event.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }} className="glass-card" style={{ padding: 'var(--space-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: event.color || 'var(--color-rose-gold)' }} />
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.125rem' }}>{event.name}</h3>
                  <span className="badge badge-info">#{event.eventOrder || 0}</span>
                </div>
                {event.description && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: 'var(--space-sm)' }}>{event.description}</p>}
                <div style={{ display: 'flex', gap: 'var(--space-lg)', fontSize: '0.8125rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                  {event.startTime && <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={14} /> {new Date(event.startTime).toLocaleString()}</span>}
                  {event.location && <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><MapPin size={14} /> {event.location}</span>}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => { setEditingEvent(event); setShowForm(true); }}><Edit2 size={16} /></button>
                <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-error)' }} onClick={() => handleDelete(event.id)}><Trash2 size={16} /></button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {events.length === 0 && (
        <div style={{ textAlign: 'center', padding: 'var(--space-3xl) 0', color: 'var(--text-muted)' }}>
          <Calendar size={48} style={{ opacity: 0.3, marginBottom: 'var(--space-md)' }} />
          <p>No events yet. Create your first event!</p>
        </div>
      )}

      <AnimatePresence>
        {showForm && <EventFormModal event={editingEvent} onSave={handleSave} onClose={() => { setShowForm(false); setEditingEvent(null); }} />}
      </AnimatePresence>
    </div>
  );
}

function EventFormModal({ event, onSave, onClose }) {
  const [form, setForm] = useState({
    name: event?.name || '', description: event?.description || '', location: event?.location || '',
    address: event?.address || '', startTime: event?.startTime?.slice(0, 16) || '', endTime: event?.endTime?.slice(0, 16) || '',
    eventOrder: event?.eventOrder || 0, latitude: event?.latitude || '', longitude: event?.longitude || '',
    icon: event?.icon || 'calendar', color: event?.color || '#D4A373',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...form, latitude: form.latitude ? parseFloat(form.latitude) : null, longitude: form.longitude ? parseFloat(form.longitude) : null });
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 'var(--space-lg)' }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
        className="glass-card" style={{ width: '100%', maxWidth: '550px', padding: 'var(--space-2xl)', background: 'var(--bg-secondary)', maxHeight: '90vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-xl)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem' }}>{event ? 'Edit Event' : 'Add Event'}</h2>
          <button className="btn btn-icon btn-ghost" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Event Name *</label>
            <input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Ceremony, Reception" /></div>
          <div className="form-group"><label className="form-label">Description</label>
            <textarea className="form-input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            <div className="form-group"><label className="form-label">Start Time</label>
              <input type="datetime-local" className="form-input" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} /></div>
            <div className="form-group"><label className="form-label">End Time</label>
              <input type="datetime-local" className="form-input" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} /></div>
          </div>
          <div className="form-group"><label className="form-label">Location Name</label>
            <input className="form-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Grand Ballroom" /></div>
          <div className="form-group"><label className="form-label">Full Address</label>
            <input className="form-input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div className="form-group">
            <label className="form-label">Location Picker (Click on map)</label>
            <div style={{ height: '250px', width: '100%', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1.5px solid var(--border-color)', marginBottom: 'var(--space-md)' }}>
              <MapContainer center={[form.latitude || 11.5564, form.longitude || 104.9282]} zoom={13} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
                <LocationMarker 
                  position={form.latitude && form.longitude ? [form.latitude, form.longitude] : null}
                  setPosition={(pos) => setForm({ ...form, latitude: pos.lat, longitude: pos.lng })}
                />
              </MapContainer>
            </div>
            {form.latitude && form.longitude && (
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Selected Coordinates: {parseFloat(form.latitude).toFixed(4)}, {parseFloat(form.longitude).toFixed(4)}
              </p>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
            <div className="form-group"><label className="form-label">Order</label>
              <input className="form-input" type="number" value={form.eventOrder} onChange={(e) => setForm({ ...form, eventOrder: parseInt(e.target.value) || 0 })} /></div>
            <div className="form-group"><label className="form-label">Color</label>
              <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} style={{ width: '100%', height: '45px', border: 'none', cursor: 'pointer', padding: 0, borderRadius: 'var(--radius-md)' }} /></div>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end', marginTop: 'var(--space-lg)' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{event ? 'Update' : 'Create Event'}</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

function LocationMarker({ position, setPosition }) {
  // Fix for default Leaflet icon issue in React
  useEffect(() => {
    delete L.Icon.Default.prototype._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    });
  }, []);

  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  return position === null ? null : (
    <Marker position={position} />
  );
}
