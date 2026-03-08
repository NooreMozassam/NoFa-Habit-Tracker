import { useEffect, useRef } from 'react';

const AuroraWallpaper = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[hsl(220,20%,6%)]">
      <div className="absolute inset-0 aurora-container">
        <div className="aurora-blob aurora-blob-1" />
        <div className="aurora-blob aurora-blob-2" />
        <div className="aurora-blob aurora-blob-3" />
        <div className="aurora-blob aurora-blob-4" />
      </div>
      <div className="absolute inset-0 bg-background/70" />
      <style>{`
        .aurora-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          opacity: 0.5;
          will-change: transform;
        }
        .aurora-blob-1 {
          width: 600px; height: 400px;
          background: linear-gradient(135deg, hsl(280 80% 50% / 0.6), hsl(200 90% 50% / 0.4));
          top: -10%; left: -5%;
          animation: aurora1 20s ease-in-out infinite;
        }
        .aurora-blob-2 {
          width: 500px; height: 500px;
          background: linear-gradient(135deg, hsl(185 80% 45% / 0.5), hsl(160 70% 40% / 0.4));
          top: 20%; right: -10%;
          animation: aurora2 25s ease-in-out infinite;
        }
        .aurora-blob-3 {
          width: 700px; height: 350px;
          background: linear-gradient(135deg, hsl(330 70% 55% / 0.3), hsl(260 80% 50% / 0.4));
          bottom: 10%; left: 20%;
          animation: aurora3 22s ease-in-out infinite;
        }
        .aurora-blob-4 {
          width: 400px; height: 400px;
          background: linear-gradient(135deg, hsl(200 90% 50% / 0.4), hsl(280 70% 55% / 0.3));
          bottom: -5%; right: 15%;
          animation: aurora4 18s ease-in-out infinite;
        }
        @keyframes aurora1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(100px, 50px) scale(1.1); }
          66% { transform: translate(-50px, 80px) scale(0.95); }
        }
        @keyframes aurora2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(-80px, 60px) scale(1.15); }
          66% { transform: translate(40px, -40px) scale(0.9); }
        }
        @keyframes aurora3 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(60px, -50px) scale(1.1); }
        }
        @keyframes aurora4 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(-70px, -30px) rotate(20deg); }
        }
      `}</style>
    </div>
  );
};

export default AuroraWallpaper;
