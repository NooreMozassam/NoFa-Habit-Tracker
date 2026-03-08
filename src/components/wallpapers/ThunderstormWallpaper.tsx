import { useEffect, useRef, useState, useCallback } from 'react';

const ThunderstormWallpaper = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [flash, setFlash] = useState(0);

  // Rain + lightning canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const drops: { x: number; y: number; speed: number; length: number; opacity: number }[] = [];
    const bolts: { points: { x: number; y: number }[]; life: number; maxLife: number; opacity: number }[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Create rain drops
    for (let i = 0; i < 120; i++) {
      drops.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: Math.random() * 4 + 6,
        length: Math.random() * 15 + 10,
        opacity: Math.random() * 0.15 + 0.05,
      });
    }

    const createBolt = () => {
      const startX = Math.random() * canvas.width;
      const points: { x: number; y: number }[] = [{ x: startX, y: 0 }];
      let y = 0;

      while (y < canvas.height * 0.7) {
        y += Math.random() * 40 + 20;
        const prevX = points[points.length - 1].x;
        const x = prevX + (Math.random() - 0.5) * 80;
        points.push({ x, y });
      }

      bolts.push({ points, life: 0, maxLife: 20, opacity: 1 });
      setFlash(1);
      setTimeout(() => setFlash(0), 150);
    };

    // Schedule lightning
    const scheduleLightning = () => {
      const delay = 5000 + Math.random() * 7000;
      const timeout = setTimeout(() => {
        createBolt();
        scheduleLightning();
      }, delay);
      return timeout;
    };
    const lightningTimeout = scheduleLightning();

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Rain
      drops.forEach((d) => {
        d.y += d.speed;
        if (d.y > canvas.height) {
          d.y = -d.length;
          d.x = Math.random() * canvas.width;
        }

        ctx.strokeStyle = `hsla(210, 50%, 70%, ${d.opacity})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 1, d.y + d.length);
        ctx.stroke();
      });

      // Lightning bolts
      for (let i = bolts.length - 1; i >= 0; i--) {
        const bolt = bolts[i];
        bolt.life++;
        bolt.opacity = 1 - bolt.life / bolt.maxLife;

        if (bolt.life >= bolt.maxLife) {
          bolts.splice(i, 1);
          continue;
        }

        // Glow
        ctx.shadowColor = `hsla(240, 80%, 70%, ${bolt.opacity})`;
        ctx.shadowBlur = 20;
        ctx.strokeStyle = `hsla(240, 80%, 80%, ${bolt.opacity})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        bolt.points.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();

        // Bright core
        ctx.shadowBlur = 0;
        ctx.strokeStyle = `hsla(0, 0%, 100%, ${bolt.opacity * 0.8})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        bolt.points.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.stroke();
        ctx.shadowColor = 'transparent';
      }

      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      clearTimeout(lightningTimeout);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="fixed inset-0 -z-10 bg-[hsl(220,25%,5%)]">
      {/* Cloud layer */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-0 w-full h-[40%]" style={{
          background: 'linear-gradient(180deg, hsl(220 20% 15% / 0.8), transparent)',
        }}>
          <div className="storm-cloud storm-cloud-1" />
          <div className="storm-cloud storm-cloud-2" />
          <div className="storm-cloud storm-cloud-3" />
        </div>
      </div>

      <canvas ref={canvasRef} className="absolute inset-0" />

      {/* Lightning flash overlay */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-150"
        style={{
          background: 'hsl(240 60% 80% / 0.08)',
          opacity: flash,
        }}
      />

      <div className="absolute inset-0 bg-background/65" />

      <style>{`
        .storm-cloud {
          position: absolute;
          border-radius: 50%;
          filter: blur(60px);
        }
        .storm-cloud-1 {
          width: 500px; height: 200px;
          background: hsl(230 20% 20% / 0.6);
          top: 0; left: 10%;
          animation: cloud-drift 30s ease-in-out infinite;
        }
        .storm-cloud-2 {
          width: 600px; height: 250px;
          background: hsl(225 25% 18% / 0.5);
          top: -5%; left: 40%;
          animation: cloud-drift 35s ease-in-out infinite reverse;
        }
        .storm-cloud-3 {
          width: 450px; height: 180px;
          background: hsl(235 20% 22% / 0.4);
          top: 2%; right: 5%;
          animation: cloud-drift 28s ease-in-out infinite;
        }
        @keyframes cloud-drift {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(50px); }
        }
      `}</style>
    </div>
  );
};

export default ThunderstormWallpaper;
