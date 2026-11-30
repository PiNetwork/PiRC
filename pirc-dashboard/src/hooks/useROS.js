import { useState, useEffect } from 'react';
import ROSLIB from 'roslib';

export function useROS(websocketUrl) {
  const [ros, setRos] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!websocketUrl) return;

    // Avoid mixed-content SecurityError when served over HTTPS with ws://localhost
    if (
      typeof window !== 'undefined' &&
      window.location.protocol === 'https:' &&
      websocketUrl.startsWith('ws://')
    ) {
      setConnected(false);
      setRos(null);
      return;
    }

    let rosInstance;
    try {
      rosInstance = new ROSLIB.Ros({
        url: websocketUrl
      });

      rosInstance.on('connection', () => {
        setConnected(true);
        setRos(rosInstance);
      });

      rosInstance.on('error', () => {
        setConnected(false);
      });

      rosInstance.on('close', () => {
        setConnected(false);
        setRos(null);
      });
    } catch {
      setConnected(false);
      setRos(null);
    }

    return () => {
      try {
        rosInstance?.close();
      } catch {
        // Ignore close errors when offline
      }
    };
  }, [websocketUrl]);

  return { ros, connected };
}
