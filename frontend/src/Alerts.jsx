import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const load = () =>
      fetch(`${API}/alerts`)
        .then((res) => (res.ok ? res.json() : []))
        .then(setAlerts)
        .catch(() => {});
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="card">
      <h2>Alerts</h2>
      {alerts.length === 0 && <p>No alerts</p>}
      {alerts.map((a, i) => (
        <p key={i} className={`al ${a.startsWith("Token") ? "wait" : "bad"}`}>{a}</p>
      ))}
    </section>
  );
}