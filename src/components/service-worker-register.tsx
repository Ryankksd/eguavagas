"use client";

import { useEffect } from "react";

/** Registra o service worker (public/sw.js) quando o app abre. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error) => {
        console.error("Falha ao registrar o service worker", error);
      });
    }
  }, []);
  return null;
}
