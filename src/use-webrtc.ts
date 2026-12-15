import { useEffect, useRef, useState } from 'react';

export type StreamStatus = 'connecting' | 'live' | 'error';

export function useWebRtc(whepUrl: string) {
  const [status, setStatus] = useState<StreamStatus>('connecting');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);

  useEffect(() => {
    if (!whepUrl) return;

    let isCancelled = false;
    setStatus('connecting');
    setErrorMsg(null);

    // 1. Create WebRTC PeerConnection
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
      ],
    });
    pcRef.current = pc;

    // 2. Set transceivers to receive only
    pc.addTransceiver('video', { direction: 'recvonly' });
    pc.addTransceiver('audio', { direction: 'recvonly' });

    // 3. Attach incoming remote stream to video tag
    pc.ontrack = (event) => {
      if (videoRef.current && event.streams[0]) {
        videoRef.current.srcObject = event.streams[0];
        setStatus('live');
      }
    };

    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === 'failed' || pc.iceConnectionState === 'disconnected') {
        setStatus('error');
        setErrorMsg('WebRTC connection dropped');
      }
    };

    // 4. Negotiate with MediaMTX via WHEP POST request
    async function startStream() {
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        // Small delay to collect local candidates
        await new Promise((r) => setTimeout(r, 150));

        const res = await fetch(whepUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/sdp',
          },
          body: pc.localDescription?.sdp,
        });

        if (!res.ok) {
          throw new Error(`MediaMTX returned status ${res.status}`);
        }

        const answerSdp = await res.text();
        if (!isCancelled) {
          await pc.setRemoteDescription(
            new RTCSessionDescription({
              type: 'answer',
              sdp: answerSdp,
            })
          );
        }
      } catch (err: any) {
        console.error('[WebRTC WHEP Error]:', err);
        if (!isCancelled) {
          setStatus('error');
          setErrorMsg(err.message || 'Failed to connect to stream');
        }
      }
    }

    startStream();

    return () => {
      isCancelled = true;
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
    };
  }, [whepUrl]);

  return { videoRef, status, errorMsg };
}