import Echo from "laravel-echo";
import Pusher from "pusher-js";

if (typeof window !== "undefined") {
  window.Pusher = Pusher;
}

let echo = null;
let connectionPromise = null;

export function connectEcho(token) {
  if (echo && connectionPromise) return connectionPromise;
  if (!token) return Promise.reject(new Error("No token provided."));

  const key = import.meta.env.VITE_REVERB_APP_KEY;
  if (!key) return Promise.reject(new Error("Missing VITE_REVERB_APP_KEY"));
  const host = import.meta.env.VITE_REVERB_HOST ?? window.location.hostname;
  const port = Number(import.meta.env.VITE_REVERB_PORT ?? 8080);
  const scheme = (import.meta.env.VITE_REVERB_SCHEME ?? "http").toLowerCase();
  const apiBase = (
    import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000"
  ).replace(/\/$/, "");

  echo = new Echo({
    broadcaster: "reverb",
    key,
    wsHost: host,
    wsPort: port,
    wssPort:
      scheme === "https"
        ? Number(import.meta.env.VITE_REVERB_PORT) || 443
        : port,
    forceTLS: scheme === "https",
    enabledTransports: ["ws", "wss"],
    authEndpoint: `${apiBase}/broadcasting/auth`,
    auth: {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
    },
  });

  connectionPromise = new Promise((resolve, reject) => {
    const conn = echo.connector.pusher.connection;

    const onConnected = () => {
      cleanup();
      resolve(echo);
    };

    const onError = (error) => {
      cleanup();
      try {
        echo.disconnect();
      } catch {}
      echo = null;
      connectionPromise = null;
      reject(error);
    };

    function cleanup() {
      conn.unbind("connected", onConnected);
      conn.unbind("error", onError);
    }

    conn.bind("connected", onConnected);
    conn.bind("error", onError);
  });

  return connectionPromise;
}

export function getEcho() {
  return echo;
}

export function disconnectEcho() {
  if (!echo) return;
  try {
    echo.disconnect();
  } finally {
    echo = null;
    connectionPromise = null;
  }
}

export function setEchoToken(nextToken) {
  if (echo?.connector?.pusher?.config?.auth?.headers) {
    echo.connector.pusher.config.auth.headers.Authorization = `Bearer ${nextToken}`;
  }
}
