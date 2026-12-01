"use client";

import { useEffect, useState } from "react";
import { Download, WifiOff } from "lucide-react";
import { useOnline } from "./providers";

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaControls() {
  const online = useOnline();
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [installing, setInstalling] = useState(false);
  const [hint, setHint] = useState(false);
  const [standalone, setStandalone] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => setHint(true));
    }
    const onPrompt = (event: Event) => { event.preventDefault(); setInstall(event as InstallEvent); };
    const onInstalled = () => { setInstall(null); setStandalone(true); };
    const media = window.matchMedia("(display-mode: standalone)");
    const update = () => setStandalone(media.matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    update();
    media.addEventListener("change", update);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      media.removeEventListener("change", update);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function installApp() {
    if (!install) { setHint(v => !v); return; }
    setInstalling(true);
    try { await install.prompt(); await install.userChoice; } finally { setInstall(null); setInstalling(false); }
  }

  return <>
    {!online && <div role="alert" className="offline-banner"><WifiOff size={17} aria-hidden="true" />You’re offline. Connect to view current availability or make a booking.</div>}
    {!standalone && <div className="install-wrap">
      <button className="install-button" disabled={installing} onClick={() => void installApp().catch(() => setHint(true))}><Download size={16} aria-hidden="true" />{installing ? "Installing…" : "Install app"}</button>
      {hint && <p role="status" className="install-hint">On iPhone or iPad, open in Safari and choose Share → Add to Home Screen. On Android, use the browser’s Install app menu. Installation requires HTTPS and a production build.</p>}
    </div>}
  </>;
}
