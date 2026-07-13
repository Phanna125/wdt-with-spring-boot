import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Image, Mic, Play, Pause, Download } from 'lucide-react';
import { useWeddingStore } from '../../store/useStore';

export default function MediaGallery() {
  const { currentWedding, audioGuestbook, mediaUploads, fetchAudioGuestbook, fetchMediaUploads } = useWeddingStore();
  const [tab, setTab] = useState('photos');
  const [playingAudio, setPlayingAudio] = useState(null);
  const weddingId = currentWedding?.id;

  useEffect(() => {
    if (weddingId) {
      fetchMediaUploads(weddingId);
      fetchAudioGuestbook(weddingId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weddingId]);

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: 'var(--space-xl)' }}>
        <span className="gradient-text">Media Gallery</span>
      </h2>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-xl)' }}>
        {['photos', 'audio'].map((t) => (
          <button key={t} className={`btn ${tab === t ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab(t)}>
            {t === 'photos' ? <Image size={16} /> : <Mic size={16} />}
            {t === 'photos' ? `Photos (${mediaUploads.length})` : `Audio (${audioGuestbook.length})`}
          </button>
        ))}
      </div>

      {/* Photos Grid */}
      {tab === 'photos' && (
        <div>
          {mediaUploads.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 'var(--space-md)' }}>
              {mediaUploads.map((media, i) => (
                <motion.div key={media.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.03 }} className="glass-card"
                  style={{ overflow: 'hidden', borderRadius: 'var(--radius-lg)' }}>
                  {media.fileType?.startsWith('image') ? (
                    <img src={media.fileUrl} alt={media.caption || 'Upload'}
                      style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '100%', height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--border-color)' }}>
                      <Play size={48} color="var(--text-muted)" />
                    </div>
                  )}
                  <div style={{ padding: 'var(--space-md)' }}>
                    {media.guestName && <p style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{media.guestName}</p>}
                    {media.caption && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{media.caption}</p>}
                    <p style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                      {new Date(media.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <EmptyState icon={Image} message="No photos uploaded yet" />
          )}
        </div>
      )}

      {/* Audio List */}
      {tab === 'audio' && (
        <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
          {audioGuestbook.length > 0 ? audioGuestbook.map((audio, i) => (
            <motion.div key={audio.id} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }} className="glass-card" style={{ padding: 'var(--space-lg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                <div style={{
                  width: '48px', height: '48px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--color-rose-gold), var(--color-burgundy-light))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <Mic size={20} color="white" />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{audio.guestName || 'Anonymous Guest'}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {audio.durationSeconds ? `${Math.floor(audio.durationSeconds / 60)}:${String(audio.durationSeconds % 60).padStart(2, '0')}` : '—'}
                    {' • '}{new Date(audio.createdAt).toLocaleString()}
                  </p>
                  <audio src={audio.fileUrl} controls style={{ width: '100%', marginTop: 'var(--space-sm)', height: '32px' }} />
                </div>
              </div>
            </motion.div>
          )) : (
            <EmptyState icon={Mic} message="No voice messages yet" />
          )}
        </div>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, message }) {
  return (
    <div style={{ textAlign: 'center', padding: 'var(--space-3xl) 0', color: 'var(--text-muted)' }}>
      <Icon size={48} style={{ opacity: 0.3, marginBottom: 'var(--space-md)' }} />
      <p>{message}</p>
    </div>
  );
}
