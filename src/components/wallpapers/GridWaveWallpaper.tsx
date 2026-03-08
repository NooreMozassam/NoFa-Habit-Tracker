import { useEffect, useRef } from 'react';

const GridWaveWallpaper = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const animate = () => {
      time += 0.008;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const spacing = 40;
      const cols = Math.ceil(canvas.width / spacing) + 1;
      const rows = Math.ceil(canvas.height / spacing) + 1;

      ctx.strokeStyle = 'hsla(200, 80%, 50%, 0.12)';
      ctx.lineWidth = 0.5;

      // Horizontal lines with wave
      for (let row = 0; row < rows; row++) {
        ctx.beginPath();
        for (let col = 0; col <= cols; col++) {
          const x = col * spacing;
          const y = row * spacing + Math.sin(col * 0.15 + time + row * 0.1) * 8;
          if (col === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Vertical lines with wave
      for (let col = 0; col < cols; col++) {
        ctx.beginPath();
        for (let row = 0; row <= rows; row++) {
          const x = col * spacing + Math.sin(row * 0.15 + time + col * 0.1) * 8;
          const y = row * spacing;
          if (row === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Glow nodes at intersections
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = col * spacing + Math.sin(row * 0.15 + time + col * 0.1) * 8;
          const y = row * spacing + Math.sin(col * 0.15 + time + row * 0.1) * 8;
          const intensity = (Math.sin(time + col * 0.3 + row * 0.2) + 1) / 2;

          if (intensity > 0.7) {
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, 6);
            gradient.addColorStop(0, `hsla(185, 80%, 55%, ${intensity * 0.5})`);
            gradient.addColorStop(1, `hsla(185, 80%, 55%, 0)`);
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="fixed inset-0 -z-10 bg-[hsl(220,20%,6%)]">
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div className="absolute inset-0 bg-background/70" />
    </div>
  );
};

export default GridWaveWallpaper;
