import { useEffect, useState } from "react";
import Alerts from "./Alerts.jsx";
import Graph from "./Graph.jsx";
import Approvals from "./Approvals.jsx";
import Insights from "./Insights.jsx";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const pill = { success: "ok", running: "run", failed: "bad" };

export default function App() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = () =>
      fetch(`${API}/events`)
        .then((res) => { if (!res.ok) throw new Error(); return res.json(); })
        .then((data) => { setEvents(data); setError(""); })
        .catch(() => setError("Cannot reach the backend"));
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, []);

  const total = events.reduce((sum, e) => sum + e.cost, 0);
  const stats = [
    ["Active agents", new Set(events.map((e) => e.agent)).size],
    ["Tasks running", events.filter((e) => e.status === "running").length],
    ["Failed runs", events.filter((e) => e.status === "failed").length],
    ["Cost per run", `₹${events.length ? (total / events.length).toFixed(2) : "0.00"}`],
  ];

  return (
    <main className="app">
      <div className="wrap">
        <h1><span className="logo" />Argus Control Tower</h1>
        {error && <p className="al bad">{error}</p>}

        <div className="g stats">
          {stats.map(([label, value]) => (
            <div className="card" key={label}>
              <span>{label}</span><br /><strong>{value}</strong>
            </div>
          ))}
        </div>

        <div className="g">
          <section className="card">
            <h2>Agents</h2>
            <div className="scroll">
              <table>
                <thead><tr><th>Agent</th><th>Task</th><th>Status</th><th>Tokens</th><th>Cost</th></tr></thead>
                <tbody>
                  {events.slice(0, 15).map((e) => (
                    <tr key={e.id}>
                      <td><b>{e.agent}</b></td><td>{e.task}</td>
                      <td><span className={`pill ${pill[e.status] || "wait"}`}>{e.status}</span></td>
                      <td>{e.tokens}</td><td>₹{e.cost}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <Graph />
        </div>

        <div className="g">
          <Alerts />
          <Approvals />
        </div>

        <div className="g">
          <Insights events={events} />
        </div>
      </div>
    </main>
  );
}