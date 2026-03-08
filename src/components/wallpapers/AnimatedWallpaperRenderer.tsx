import { lazy, Suspense } from 'react';

const AuroraWallpaper = lazy(() => import('./AuroraWallpaper'));
const ParticlesWallpaper = lazy(() => import('./ParticlesWallpaper'));
const GridWaveWallpaper = lazy(() => import('./GridWaveWallpaper'));
const LiquidBlobWallpaper = lazy(() => import('./LiquidBlobWallpaper'));
const CosmicWallpaper = lazy(() => import('./CosmicWallpaper'));
const ThunderstormWallpaper = lazy(() => import('./ThunderstormWallpaper'));

export const ANIMATED_WALLPAPERS = [
  'anim-aurora',
  'anim-particles',
  'anim-grid-wave',
  'anim-liquid-blob',
  'anim-cosmic',
  'anim-thunderstorm',
] as const;

export type AnimatedWallpaperType = typeof ANIMATED_WALLPAPERS[number];

export function isAnimatedWallpaper(value: string): value is AnimatedWallpaperType {
  return ANIMATED_WALLPAPERS.includes(value as AnimatedWallpaperType);
}

const AnimatedWallpaperRenderer = ({ type }: { type: AnimatedWallpaperType }) => {
  return (
    <Suspense fallback={null}>
      {type === 'anim-aurora' && <AuroraWallpaper />}
      {type === 'anim-particles' && <ParticlesWallpaper />}
      {type === 'anim-grid-wave' && <GridWaveWallpaper />}
      {type === 'anim-liquid-blob' && <LiquidBlobWallpaper />}
      {type === 'anim-cosmic' && <CosmicWallpaper />}
      {type === 'anim-thunderstorm' && <ThunderstormWallpaper />}
    </Suspense>
  );
};

export default AnimatedWallpaperRenderer;
