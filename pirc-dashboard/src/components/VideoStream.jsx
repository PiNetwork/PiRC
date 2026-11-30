import React, { useEffect, useRef } from 'react';

function VideoStream({ robotId }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const canvas = videoRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frameId;
    let t = 0;

    const renderFrame = () => {
      t += 0.03;
      const { width, height } = canvas;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, width, height);

      // Simulated HUD grid & horizon
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Simulated YOLOv10 target bounding box
      const bx = width * 0.35 + Math.sin(t) * 40;
      const by = height * 0.35 + Math.cos(t * 0.8) * 15;
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, 90, 60);
      ctx.fillStyle = '#10b981';
      ctx.font = '12px monospace';
      ctx.fillText(`TARGET 0.94`, bx, by - 6);

      // Status overlay
      ctx.fillStyle = '#e5e7eb';
      ctx.font = '13px monospace';
      ctx.fillText(`CAM: ${robotId.toUpperCase()} | 60 FPS | STANDBY PREVIEW`, 12, 22);

      frameId = requestAnimationFrame(renderFrame);
    };

    frameId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(frameId);
  }, [robotId]);

  return (
    <div className="w-full">
      <div className="w-full h-56 bg-black rounded-lg overflow-hidden">
        <canvas ref={videoRef} width={640} height={240} className="w-full h-full object-cover" />
      </div>
      <div className="text-center text-sm text-gray-400 mt-2">
        60FPS H.265 • {robotId}
      </div>
    </div>
  );
}

export default VideoStream;
