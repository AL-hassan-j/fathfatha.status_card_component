import { useState } from "react";
import styles from "./StatusCard.module.css";
import { TEXT } from "./translations";
import useServerStatus from "./useServerStatus";

const getSpeed = (ms) => (ms < 300 ? "excellent" : ms < 1000 ? "good" : "slow");

const readLang = () => {
  try {
    return localStorage.getItem("statusLang") === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
};

export default function StatusCard({ url = "/api/status" }) {
  const { data, error, duration, httpStatus, checkedAt, history, loading, refresh } = useServerStatus(url);
  const [open, setOpen] = useState(true);
  const [lang, setLang] = useState(readLang);
  const [copied, setCopied] = useState(false);
  const t = TEXT[lang];
  const isAr = lang === "ar";

  const toggleLang = () => {
    const next = isAr ? "en" : "ar";
    setLang(next);
      localStorage.setItem("statusLang", next);
  };

  const copyJson = async () => {
 
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
  
  };

  const online = data?.status === "online";
  const healthy = online && data.database.connected;
  const tone = !checkedAt ? styles.warn : healthy ? styles.ok : styles.bad;
  const title = data
    ? online ? t.online : data.status === "degraded" ? t.degraded : `${t.serverStatus}: ${data.status}`
    : error ? t.failed : t.checking;

  
  const speed = data && duration !== null ? getSpeed(duration) : null;
  const speedTone = { excellent: styles.ok, good: styles.warn, slow: styles.bad }[speed];

  const times = history.filter((h) => h.ok).map((h) => h.duration);
  const peak = Math.max(1, ...history.map((h) => h.duration));
  const stats = times.length
    ? [
        [t.min, Math.min(...times)],
        [t.avg, Math.round(times.reduce((a, b) => a + b, 0) / times.length)],
        [t.max, Math.max(...times)],
      ]
    : [];

  const rows = data
    ? [
        [t.status, data.status],
        [t.version, data.version],
        [t.environment, data.environment],
        [t.database, data.database.status],
        [t.serverTime, new Date(data.serverTimeUtc).toLocaleString("en-GB")],
      ]
    : [];

  return (
    <aside className={styles.card} dir={isAr ? "rtl" : "ltr"} lang={lang}>
      <header className={`${styles.header} ${tone}`}>
        <span className={styles.dot} />
        <strong className={styles.title} aria-live="polite">{title}</strong>
        <button type="button" className={`${styles.iconButton} ${styles.langButton}`}
          onClick={toggleLang} aria-label={t.switchLang} title={t.switchLang}>
          {isAr ? "EN" : "ع"}
        </button>
        <button type="button" className={styles.iconButton} onClick={refresh}
          disabled={loading} aria-label={t.refresh} title={t.refresh}>
          <span className={loading ? styles.spin : undefined}>↻</span>
        </button>
        <button type="button" className={styles.iconButton} onClick={() => setOpen((v) => !v)}
          aria-label={open ? t.collapse : t.expand} aria-expanded={open}>
          {open ? "−" : "+"}
        </button>
      </header>

      {open && checkedAt && (
        <div className={styles.body}>
          {error && (
            <p className={`${styles.message} ${styles.bad}`}>
              {error === "timeout" ? t.timeout : error === "offline" ? t.offline : error}
            </p>
          )}

          <div className={styles.metrics}>
            <div className={styles.metric}>
              <span>{t.duration}</span>
              <strong>{duration} <small>{t.ms}</small></strong>
            </div>
            <div className={`${styles.metric} ${speedTone ?? ""}`}>
              <span>{t.speed}</span>
              <strong className={styles.toned}>{speed ? t[speed] : "—"}</strong>
            </div>
            <div className={styles.metric}>
              <span>{t.http}</span>
              <strong>{httpStatus ?? "—"}</strong>
            </div>
          </div>

          <section className={styles.history}>
            <h4>{t.history}</h4>
            <div className={styles.bars} dir="ltr">
              {history.map((h) => (
                <span key={h.id}
                  className={`${styles.bar} ${h.ok ? styles.ok : styles.bad}`}
                  style={{ height: `${Math.max(8, (h.duration / peak) * 100)}%` }}
                  title={`${h.duration} ms`} />
              ))}
            </div>
            <div className={styles.stats}>
              {stats.map(([label, value]) => (
                <span key={label}>{label}: <b>{value}</b></span>
              ))}
            </div>
          </section>

          {data && (
            <>
              <dl className={styles.list}>
                {rows.map(([label, value]) => (
                  <div className={styles.row} key={label}>
                    <dt>{label}</dt>
                    <dd dir="ltr">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className={`${styles.message} ${data.database.connected ? styles.ok : styles.bad}`}>
                {isAr ? data.database.messageAr : data.database.messageEn}
              </p>
              <p className={styles.note}>{isAr ? data.noteAr : data.noteEn}</p>
            </>
          )}

          <footer className={styles.footer}>
            <span>{t.lastCheck}: <bdi>{checkedAt.toLocaleTimeString("en-GB")}</bdi></span>
            {data && (
              <button type="button" className={styles.textButton} onClick={copyJson}>
                {copied ? t.copied : t.copy}
              </button>
            )}
          </footer>
        </div>
      )}
    </aside>
  );
}
