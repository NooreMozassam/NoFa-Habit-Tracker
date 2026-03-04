import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Apply saved settings on load
(() => {
  try {
    const stored = localStorage.getItem('app-settings');
    if (stored) {
      const settings = JSON.parse(stored);
      if (settings.wallpaper && settings.wallpaper !== 'none') {
        document.body.classList.add(`wallpaper-${settings.wallpaper}`);
      }
    }
  } catch {}
})();

createRoot(document.getElementById("root")!).render(<App />);
