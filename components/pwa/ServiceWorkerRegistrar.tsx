"use client";

import { useEffect } from "react";
import { registerServiceWorker } from "./register-service-worker";
import { unregisterServiceWorkers } from "./unregister-service-workers";

export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production") {
      registerServiceWorker();
    } else {
      unregisterServiceWorkers();
    }
  }, []);

  return null;
}
