import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { applyInterfaceStyles } from "./hooks/useInterfaceSettings";
import { DEFAULT_INTERFACE_SETTINGS } from "./types/interfaceSettings";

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

  // Apply interface settings
  try {
    const stored = localStorage.getItem('interface-settings');
    const settings = stored ? { ...DEFAULT_INTERFACE_SETTINGS, ...JSON.parse(stored) } : DEFAULT_INTERFACE_SETTINGS;
    applyInterfaceStyles(settings);
  } catch {}
})();

createRoot(document.getElementById("root")!).render(<App />);
