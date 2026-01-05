import { useEffect, useRef } from 'react';

interface Fish {
  x: number;
  y: number;
  size: number;
  speed: number;
  direction: number;
  color: string;
  tailPhase: number;
  tailSpeed: number;
}

interface Bubble {
  x: number;
  y: number;
  size: number;
  speed: number;
  wobble: number;
  wobbleSpeed: number;
}

const FISH_COLORS = [
  '#FF6B6B', // Coral red
  '#4ECDC4', // Turquoise
  '#FFE66D', // Golden yellow
  '#95E1D3', // Mint
  '#F38181', // Salmon
  '#AA96DA', // Lavender
  '#FCBAD3', // Pink
  '#A8E6CF', // Light green
  '#FF8B94', // Light coral
  '#6C5CE7', // Purple
];

const AquaBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fishRef = useRef<Fish[]>([]);
  const bubblesRef = useRef<Bubble[]>([]);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize fish
    const initFish = () => {
      fishRef.current = [];
      const fishCount = Math.min(12, Math.floor(window.innerWidth / 120));
      
      for (let i = 0; i < fishCount; i++) {
        fishRef.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: 15 + Math.random() * 20,
          speed: 0.5 + Math.random() * 1.5,
          direction: Math.random() > 0.5 ? 1 : -1,
          color: FISH_COLORS[Math.floor(Math.random() * FISH_COLORS.length)],
          tailPhase: Math.random() * Math.PI * 2,
          tailSpeed: 0.1 + Math.random() * 0.1,
        });
      }
    };

    // Initialize bubbles
    const initBubbles = () => {
      bubblesRef.current = [];
      const bubbleCount = Math.min(25, Math.floor(window.innerWidth / 60));
      
      for (let i = 0; i < bubbleCount; i++) {
        bubblesRef.current.push({
          x: Math.random() * canvas.width,
          y: canvas.height + Math.random() * 100,
          size: 3 + Math.random() * 12,
          speed: 0.5 + Math.random() * 1.5,
          wobble: 0,
          wobbleSpeed: 0.02 + Math.random() * 0.03,
        });
      }
    };

    initFish();
    initBubbles();

    // Draw fish
    const drawFish = (fish: Fish) => {
      ctx.save();
      ctx.translate(fish.x, fish.y);
      ctx.scale(fish.direction, 1);

      const tailWag = Math.sin(fish.tailPhase) * 0.3;

      // Body gradient
      const bodyGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, fish.size);
      bodyGradient.addColorStop(0, fish.color);
      bodyGradient.addColorStop(1, adjustColor(fish.color, -30));

      // Body (ellipse)
      ctx.beginPath();
      ctx.ellipse(0, 0, fish.size, fish.size * 0.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = bodyGradient;
      ctx.fill();

      // Tail
      ctx.beginPath();
      ctx.moveTo(-fish.size * 0.8, 0);
      ctx.quadraticCurveTo(
        -fish.size * 1.3, 
        -fish.size * 0.4 + tailWag * fish.size,
        -fish.size * 1.5, 
        -fish.size * 0.3 + tailWag * fish.size * 0.5
      );
      ctx.quadraticCurveTo(
        -fish.size * 1.2, 
        0,
        -fish.size * 1.5, 
        fish.size * 0.3 + tailWag * fish.size * 0.5
      );
      ctx.quadraticCurveTo(
        -fish.size * 1.3, 
        fish.size * 0.4 + tailWag * fish.size,
        -fish.size * 0.8, 
        0
      );
      ctx.fillStyle = adjustColor(fish.color, -20);
      ctx.fill();

      // Dorsal fin
      ctx.beginPath();
      ctx.moveTo(-fish.size * 0.2, -fish.size * 0.4);
      ctx.quadraticCurveTo(fish.size * 0.1, -fish.size * 0.8, fish.size * 0.3, -fish.size * 0.45);
      ctx.lineTo(fish.size * 0.1, -fish.size * 0.4);
      ctx.fillStyle = adjustColor(fish.color, -15);
      ctx.fill();

      // Eye
      ctx.beginPath();
      ctx.arc(fish.size * 0.5, -fish.size * 0.1, fish.size * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(fish.size * 0.55, -fish.size * 0.1, fish.size * 0.08, 0, Math.PI * 2);
      ctx.fillStyle = '#1a1a2e';
      ctx.fill();

      // Sparkle highlight
      ctx.beginPath();
      ctx.arc(fish.size * 0.52, -fish.size * 0.13, fish.size * 0.03, 0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.fill();

      ctx.restore();
    };

    // Draw bubble
    const drawBubble = (bubble: Bubble) => {
      ctx.save();
      
      const gradient = ctx.createRadialGradient(
        bubble.x - bubble.size * 0.3, 
        bubble.y - bubble.size * 0.3, 
        0,
        bubble.x, 
        bubble.y, 
        bubble.size
      );
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
      gradient.addColorStop(0.5, 'rgba(100, 200, 255, 0.3)');
      gradient.addColorStop(1, 'rgba(100, 200, 255, 0.1)');

      ctx.beginPath();
      ctx.arc(bubble.x, bubble.y, bubble.size, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Bubble highlight
      ctx.beginPath();
      ctx.arc(
        bubble.x - bubble.size * 0.3, 
        bubble.y - bubble.size * 0.3, 
        bubble.size * 0.2, 
        0, 
        Math.PI * 2
      );
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.fill();

      ctx.restore();
    };

    // Draw water caustics (light patterns)
    const drawCaustics = (time: number) => {
      ctx.save();
      ctx.globalAlpha = 0.03;
      
      for (let i = 0; i < 5; i++) {
        const x = (Math.sin(time * 0.001 + i) * 0.5 + 0.5) * canvas.width;
        const y = (Math.cos(time * 0.0015 + i * 2) * 0.5 + 0.5) * canvas.height;
        
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, 300);
        gradient.addColorStop(0, 'rgba(100, 255, 255, 1)');
        gradient.addColorStop(1, 'rgba(100, 255, 255, 0)');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      
      ctx.restore();
    };

    // Animation loop
    const animate = (time: number) => {
      // Create underwater gradient
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#0a4f5c');
      gradient.addColorStop(0.3, '#0d6b7a');
      gradient.addColorStop(0.6, '#0a5966');
      gradient.addColorStop(1, '#063d47');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw caustics
      drawCaustics(time);

      // Update and draw bubbles
      bubblesRef.current.forEach((bubble) => {
        bubble.y -= bubble.speed;
        bubble.wobble += bubble.wobbleSpeed;
        bubble.x += Math.sin(bubble.wobble) * 0.5;

        if (bubble.y < -bubble.size) {
          bubble.y = canvas.height + bubble.size;
          bubble.x = Math.random() * canvas.width;
        }

        drawBubble(bubble);
      });

      // Update and draw fish
      fishRef.current.forEach((fish) => {
        fish.x += fish.speed * fish.direction;
        fish.y += Math.sin(time * 0.002 + fish.x * 0.01) * 0.3;
        fish.tailPhase += fish.tailSpeed;

        // Reverse direction at edges
        if (fish.x > canvas.width + fish.size * 2) {
          fish.x = -fish.size * 2;
        } else if (fish.x < -fish.size * 2) {
          fish.x = canvas.width + fish.size * 2;
        }

        // Keep fish in vertical bounds
        if (fish.y < fish.size) fish.y = fish.size;
        if (fish.y > canvas.height - fish.size) fish.y = canvas.height - fish.size;

        drawFish(fish);
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10"
      style={{ background: 'linear-gradient(180deg, #0a4f5c 0%, #063d47 100%)' }}
    />
  );
};

// Helper function to adjust color brightness
const adjustColor = (hex: string, amount: number): string => {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
  const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};

export default AquaBackground;
