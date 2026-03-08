import { useEffect, useRef } from 'react';

const CosmicWallpaper = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;

    const stars: { x: number; y: number; size: number; twinkle: number; speed: number }[] = [];
    const nebulae: { x: number; y: number; r: number; hue: number; speed: number; phase: number }[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Create stars
    for (let i = 0; i < 150; i++) {
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.5 + 0.3,
        twinkle: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.02 + 0.005,
      });
    }

    // Create nebulae
    for (let i = 0; i < 4; i++) {
      nebulae.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 200 + 150,
        hue: [260, 200, 300, 180][i],
        speed: (Math.random() - 0.5) * 0.15,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const animate = () => {
      time += 0.005;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Nebulae
      nebulae.forEach((n) => {
        const offsetX = Math.sin(time + n.phase) * 30;
        const offsetY = Math.cos(time * 0.7 + n.phase) * 20;
        const pulse = 1 + Math.sin(time * 0.5 + n.phase) * 0.15;

        const gradient = ctx.createRadialGradient(
          n.x + offsetX, n.y + offsetY, 0,
          n.x + offsetX, n.y + offsetY, n.r * pulse
        );
        gradient.addColorStop(0, `hsla(${n.hue}, 60%, 40%, 0.12)`);
        gradient.addColorStop(0.5, `hsla(${n.hue}, 50%, 35%, 0.06)`);
        gradient.addColorStop(1, `hsla(${n.hue}, 40%, 30%, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(n.x + offsetX, n.y + offsetY, n.r * pulse, 0, Math.PI * 2);
        ctx.fill();
      });

      // Stars
      stars.forEach((s) => {
        s.twinkle += s.speed;
        const opacity = 0.3 + Math.sin(s.twinkle) * 0.35 + 0.35;

        ctx.fillStyle = `hsla(0, 0%, 100%, ${opacity})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();

        // Subtle glow on brighter stars
        if (s.size > 1) {
          const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 5);
          glow.addColorStop(0, `hsla(210, 60%, 80%, ${opacity * 0.3})`);
          glow.addColorStop(1, `hsla(210, 60%, 80%, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="fixed inset-0 -z-10 bg-[hsl(230,25%,4%)]">
      <canvas ref={canvasRef} className="absolute inset-0" />
      <div className="absolute inset-0 bg-background/60" />
    </div>
  );
};

export default CosmicWallpaper;
