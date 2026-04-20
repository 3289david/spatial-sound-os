'use client';

import { useEffect, useRef } from 'react';
import { audioEngine } from '@/lib/audio-engine';

export default function Visualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      animRef.current = requestAnimationFrame(draw);
      const data = audioEngine.getFrequencyData();
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (!data) return;

      const bars = 32;
      const barW = w / bars - 1;
      const step = Math.floor(data.length / bars);

      for (let i = 0; i < bars; i++) {
        const val = data[i * step] / 255;
        const barH = val * h;
        const x = i * (barW + 1);

        const gradient = ctx.createLinearGradient(x, h, x, h - barH);
        gradient.addColorStop(0, 'rgba(124, 58, 237, 0.6)');
        gradient.addColorStop(1, 'rgba(167, 139, 250, 0.3)');
        ctx.fillStyle = gradient;
        ctx.fillRect(x, h - barH, barW, barH);
      }
    };

    draw();
    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={128}
      height={32}
      className="hidden md:block rounded opacity-80"
    />
  );
}
