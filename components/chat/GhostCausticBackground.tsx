'use client';

import React, { useEffect, useRef } from 'react';

export const GhostCausticBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);

    let time = 0;
    const render = () => {
      time += 0.008;
      ctx.clearRect(0, 0, width, height);

      // Draw subtle organic caustic waves resembling neural frost / ghost ether
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#000000');
      gradient.addColorStop(0.5, '#08080d');
      gradient.addColorStop(1, '#000000');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Caustic light beams
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        const x = width * 0.5 + Math.sin(time * (0.5 + i * 0.2)) * (width * 0.4);
        const y = height * 0.3 + Math.cos(time * (0.4 + i * 0.15)) * (height * 0.3);
        const radius = Math.min(width, height) * (0.45 + i * 0.15);

        const radGrad = ctx.createRadialGradient(x, y, 10, x, y, radius);
        if (i === 0) {
          radGrad.addColorStop(0, 'rgba(10, 132, 255, 0.07)');
          radGrad.addColorStop(0.6, 'rgba(255, 107, 43, 0.03)');
          radGrad.addColorStop(1, 'transparent');
        } else if (i === 1) {
          radGrad.addColorStop(0, 'rgba(255, 107, 43, 0.06)');
          radGrad.addColorStop(0.5, 'rgba(10, 132, 255, 0.02)');
          radGrad.addColorStop(1, 'transparent');
        } else {
          radGrad.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
          radGrad.addColorStop(0.7, 'transparent');
        }

        ctx.fillStyle = radGrad;
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full opacity-80"
    />
  );
};
