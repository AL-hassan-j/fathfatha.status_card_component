import { useCallback, useEffect, useRef, useState } from "react";

const TIMEOUT_MS = 30_000; 
const HISTORY_SIZE = 10;

export default function useServerStatus(url) {
  const [result, setResult] = useState({
    data: null,
    error: null,
    duration: null,
    httpStatus: null,
    checkedAt: null,
  });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const request = useRef(null);

  const refresh = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const start = performance.now();
    let httpStatus = null;
    let data = null;
    let error = null;
    setLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}${url}`, { signal: controller.signal, cache: "no-store" });
      httpStatus = res.status;
       
      const json = await res.json().catch(() => null);
      if (!json?.database) throw new Error(`HTTP ${res.status}`);
      data = json;
    } catch (e) {
      error = controller.signal.aborted
        ? "timeout"
        : navigator.onLine ? e.message : "offline";
    }

    clearTimeout(timeout);
    if (request.current !== controller) return;  

    const duration = Math.round(performance.now() - start);
    setResult({ data, error, duration, httpStatus, checkedAt: new Date() });
    setHistory((list) =>
      [...list, { id: start, duration, ok: data?.database.connected === true }].slice(-HISTORY_SIZE)
    );
    setLoading(false);
  }, [url]);

  useEffect(() => {
    refresh();
    return () => {
      const current = request.current;
      request.current = null;
      current?.abort();
    };
  }, [refresh]);

  return { ...result, history, loading, refresh };
}
