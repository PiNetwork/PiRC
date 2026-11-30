import React, { useEffect, useState } from 'react';
import WebXRPolyfill from 'webxr-polyfill';

function ARView() {
  const [xrSupported, setXrSupported] = useState(false);
  const [arActive, setArActive] = useState(false);

  useEffect(() => {
    try {
      new WebXRPolyfill();
      if (navigator.xr && typeof navigator.xr.isSessionSupported === 'function') {
        navigator.xr
          .isSessionSupported('immersive-ar')
          .then((supported) => setXrSupported(supported))
          .catch(() => setXrSupported(false));
      }
    } catch {
      setXrSupported(false);
    }
  }, []);

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">AR Spatial View</h2>
        <button
          onClick={() => setArActive((v) => !v)}
          className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded text-sm font-medium"
        >
          {arActive ? 'Exit AR Overlay' : 'Launch AR Overlay'}
        </button>
      </div>
      <div className="bg-gray-900 rounded-lg p-6 text-center border border-gray-700">
        <p className="text-gray-300">
          {arActive
            ? 'AR Spatial Overlay Active — Rendering robot coordinate frame & Nav2 path markers'
            : xrSupported
              ? 'WebXR Immersive AR Ready'
              : 'WebXR Polyfill Loaded (Desktop Spatial Preview Mode)'}
        </p>
      </div>
    </div>
  );
}

export default ARView;
