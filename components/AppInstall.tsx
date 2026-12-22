"use client";

import { useEffect } from "react";

// Registers the service worker so the site can be installed as an app and
// keeps working on a weak connection. Production only: in dev it would
// serve stale pages while editing.
export default function AppInstall() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
