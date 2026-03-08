import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ScrollToTop } from "@/components/ScrollToTop";
import Index from "./pages/Index";
import Journal from "./pages/Journal";
import Notes from "./pages/Notes";
import Goals from "./pages/Goals";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";
import { lazy, Suspense, useEffect, useState } from "react";
import AnimatedWallpaperRenderer, { isAnimatedWallpaper, AnimatedWallpaperType } from "@/components/wallpapers/AnimatedWallpaperRenderer";

const TradeHistoryPage = lazy(() => import("./pages/TradeHistoryPage"));

const queryClient = new QueryClient();

function ActiveWallpaper() {
  const [wallpaper, setWallpaper] = useState<string>('none');

  useEffect(() => {
    // Read initial
    try {
      const stored = localStorage.getItem('app-settings');
      if (stored) {
        const s = JSON.parse(stored);
        if (s.wallpaper) setWallpaper(s.wallpaper);
      }
    } catch {}

    // Listen for changes
    const handler = (e: StorageEvent) => {
      if (e.key === 'app-settings' && e.newValue) {
        try {
          const s = JSON.parse(e.newValue);
          if (s.wallpaper) setWallpaper(s.wallpaper);
        } catch {}
      }
    };

    // Custom event for same-tab updates
    const customHandler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.wallpaper) setWallpaper(detail.wallpaper);
    };

    window.addEventListener('storage', handler);
    window.addEventListener('wallpaper-change', customHandler);
    return () => {
      window.removeEventListener('storage', handler);
      window.removeEventListener('wallpaper-change', customHandler);
    };
  }, []);

  if (!isAnimatedWallpaper(wallpaper)) return null;
  return <AnimatedWallpaperRenderer type={wallpaper} />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ActiveWallpaper />
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
          <Route path="/journal" element={<ProtectedRoute><Journal /></ProtectedRoute>} />
          <Route path="/notes" element={<ProtectedRoute><Notes /></ProtectedRoute>} />
          <Route path="/goals" element={<ProtectedRoute><Goals /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/trade-history" element={<ProtectedRoute><Suspense fallback={null}><TradeHistoryPage /></Suspense></ProtectedRoute>} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
