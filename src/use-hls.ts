import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

export type StreamStatus = 'connecting' | 'live' | 'error';

export function useHls(streamUrl: string) {
  const [status, setStatus] = useState<StreamStatus>('connecting');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !streamUrl) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    setStatus('connecting');
    setErrorMsg(null);

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 10,
        maxBufferLength: 6,
        xhrSetup: (xhr) => {
          xhr.setRequestHeader('ngrok-skip-browser-warning', 'true');
        },
      });

      hlsRef.current = hls;
      hls.loadSource(streamUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().then(() => setStatus('live')).catch(() => setStatus('live'));
      });

      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              setStatus('connecting');
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              setStatus('connecting');
              hls.recoverMediaError();
              break;
            default:
              setStatus('error');
              setErrorMsg('Stream connection lost');
              hls.destroy();
              break;
          }
        }
      });

      return () => {
        hls.destroy();
        hlsRef.current = null;
      };
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Native Safari
      video.src = streamUrl;
      video.addEventListener('loadedmetadata', () => {
        video.play().then(() => setStatus('live')).catch(() => setStatus('live'));
      });
      video.addEventListener('error', () => {
        setStatus('error');
        setErrorMsg('Video playback error');
      });
    } else {
      setStatus('error');
      setErrorMsg('HLS is not supported in this browser');
    }
  }, [streamUrl]);

  return { videoRef, status, errorMsg };
}