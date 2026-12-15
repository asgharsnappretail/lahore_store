import React, { useState, useRef } from 'react';
import { useHls } from './use-hls';
import { 
  Maximize2, 
  Minimize2, 
  Volume2, 
  VolumeX, 
  RefreshCw, 
  Camera, 
  ShieldCheck,
  Eye
} from 'lucide-react';

// Relative path handled seamlessly by Vite Proxy
const HLS_STREAM_URL = '/cam2/index.m3u8';

export default function App() {
  const { videoRef, status, errorMsg } = useHls(HLS_STREAM_URL);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const captureSnapshot = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 1280;
    canvas.height = videoRef.current.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const link = document.createElement('a');
      link.download = `cctv_snapshot_${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  return (
    <div style={theme.page}>
      <div style={theme.card} ref={containerRef}>
        
        {/* Header */}
        <header style={theme.header}>
          <div style={theme.brandGroup}>
            <div style={theme.iconBadge}>
              <ShieldCheck size={17} color="#1F4E79" />
            </div>
            <div>
              <div style={theme.storeTitle}>RETAIL STORE SURVEILLANCE</div>
              <div style={theme.locationSubtitle}>Point of Sale & Main Entrance</div>
            </div>
          </div>

          <div style={theme.statusGroup}>
            <span style={theme.camTag}>CAM 02</span>
            {status === 'live' && (
              <span style={theme.badgeLive}>
                <span style={theme.livePulse} />
                LIVE
              </span>
            )}
            {status === 'connecting' && (
              <span style={theme.badgeConnecting}>
                <RefreshCw size={11} className="spin-icon" />
                CONNECTING
              </span>
            )}
            {status === 'error' && (
              <span style={theme.badgeOffline}>OFFLINE</span>
            )}
          </div>
        </header>

        {/* Video Frame */}
        <div style={theme.videoFrame}>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted={isMuted}
            style={theme.video}
          />

          {/* Minimal HUD Watermark */}
          <div style={theme.hudTopLeft}>
            <span style={theme.hudBadge}>
              <Eye size={12} style={{ marginRight: 6 }} /> STORE-01 · HD
            </span>
          </div>

          {/* Controls Bar */}
          <div style={theme.controlsBar}>
            <div style={theme.controlsLeft}>
              <button 
                onClick={toggleMute} 
                style={theme.ctrlButton} 
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <button 
                onClick={captureSnapshot} 
                style={theme.ctrlButton} 
                title="Save Snapshot"
              >
                <Camera size={15} />
              </button>
            </div>

            <div style={theme.controlsRight}>
              <button 
                onClick={toggleFullscreen} 
                style={theme.ctrlButton} 
                title="Fullscreen"
              >
                {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>
            </div>
          </div>

          {/* Overlays */}
          {status === 'connecting' && (
            <div style={theme.overlay}>
              <RefreshCw size={30} color="#A9D6E5" className="spin-icon" />
              <p style={theme.overlayText}>Connecting to HLS feed over TCP…</p>
            </div>
          )}

          {status === 'error' && (
            <div style={theme.overlay}>
              <p style={{ ...theme.overlayText, color: '#fca5a5' }}>
                {errorMsg || 'Stream currently unavailable'}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer style={theme.footer}>
          <span style={theme.footerNote}>Continuous Live Monitoring</span>
          <span style={theme.footerStatus}>TCP Feed Active</span>
        </footer>

      </div>

      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
        .spin-icon { animation: spin 1.2s cubic-bezier(0.4, 0, 0.2, 1) infinite; }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.9); }
        }
      `}</style>
    </div>
  );
}

// Styled with: #1F4E79 (Navy) | #3D7EA6 (Steel) | #A9D6E5 (Sky) | #F7E7CE (Sand) | #FFF7EA (Ivory)
const theme: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#0f2338',
    color: '#FFF7EA',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px 20px',
  },
  card: {
    width: '100%',
    maxWidth: '1040px',
    backgroundColor: '#1F4E79',
    borderRadius: '20px',
    border: '1px solid rgba(169, 214, 229, 0.22)',
    boxShadow: '0 24px 60px -15px rgba(10, 25, 45, 0.75)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    padding: '16px 24px',
    backgroundColor: '#173f63',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid rgba(169, 214, 229, 0.15)',
  },
  brandGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  iconBadge: {
    width: '34px',
    height: '34px',
    borderRadius: '10px',
    backgroundColor: '#F7E7CE',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  storeTitle: {
    fontSize: '12px',
    fontWeight: 700,
    letterSpacing: '0.08em',
    color: '#FFF7EA',
  },
  locationSubtitle: {
    fontSize: '11px',
    color: '#A9D6E5',
    marginTop: '1px',
  },
  statusGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  camTag: {
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '0.06em',
    color: '#1F4E79',
    backgroundColor: '#F7E7CE',
    padding: '3px 9px',
    borderRadius: '6px',
  },
  badgeLive: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '11px',
    fontWeight: 600,
    letterSpacing: '0.04em',
    color: '#FFF7EA',
    backgroundColor: 'rgba(61, 126, 166, 0.45)',
    border: '1px solid #3D7EA6',
    padding: '3px 10px',
    borderRadius: '20px',
  },
  livePulse: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#A9D6E5',
    boxShadow: '0 0 8px #A9D6E5',
    animation: 'pulse 1.8s infinite',
  },
  badgeConnecting: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '10px',
    fontWeight: 600,
    color: '#F7E7CE',
    backgroundColor: 'rgba(247, 231, 206, 0.12)',
    padding: '3px 9px',
    borderRadius: '20px',
  },
  badgeOffline: {
    fontSize: '10px',
    fontWeight: 600,
    color: '#fca5a5',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    padding: '3px 9px',
    borderRadius: '20px',
  },
  videoFrame: {
    position: 'relative',
    width: '100%',
    aspectRatio: '16/9',
    backgroundColor: '#0c1a29',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    display: 'block',
  },
  hudTopLeft: {
    position: 'absolute',
    top: '16px',
    left: '16px',
    pointerEvents: 'none',
  },
  hudBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    backgroundColor: 'rgba(19, 43, 66, 0.65)',
    backdropFilter: 'blur(8px)',
    color: '#FFF7EA',
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '0.05em',
    padding: '4px 10px',
    borderRadius: '6px',
    border: '1px solid rgba(169, 214, 229, 0.25)',
  },
  controlsBar: {
    position: 'absolute',
    bottom: '16px',
    left: '16px',
    right: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    pointerEvents: 'none',
  },
  controlsLeft: {
    display: 'flex',
    gap: '8px',
    pointerEvents: 'auto',
  },
  controlsRight: {
    display: 'flex',
    gap: '8px',
    pointerEvents: 'auto',
  },
  ctrlButton: {
    backgroundColor: 'rgba(31, 78, 121, 0.75)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(169, 214, 229, 0.35)',
    color: '#FFF7EA',
    width: '34px',
    height: '34px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.18s ease',
  },
  overlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(15, 35, 56, 0.85)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayText: {
    marginTop: '12px',
    fontSize: '12px',
    fontWeight: 500,
    color: '#A9D6E5',
    letterSpacing: '0.02em',
  },
  footer: {
    padding: '12px 24px',
    backgroundColor: '#173f63',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTop: '1px solid rgba(169, 214, 229, 0.12)',
  },
  footerNote: {
    fontSize: '11px',
    color: '#A9D6E5',
    letterSpacing: '0.02em',
  },
  footerStatus: {
    fontSize: '11px',
    color: '#F7E7CE',
    fontWeight: 500,
  },
};