import { useEffect, useState } from "react";
import Alerts from "./Alerts.jsx";
import Graph from "./Graph.jsx";
import Approvals from "./Approvals.jsx";
import Insights from "./Insights.jsx";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default function App() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = () =>
      fetch(`${API}/events`)
        .then((res) => {
          if (!res.ok) throw new Error();
          return res.json();
        })
        .then((data) => {
          setEvents(data);
          setError("");
        })
        .catch(() => setError("Cannot reach the backend"));
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, []);

  const totalCost = events.reduce((sum, e) => sum + e.cost, 0);
  const failed = events.filter((e) => e.status === "failed").length;

  return (
    <main style={{ padding: 24 }}>
      <h1>Argus Control Tower</h1>
      <Alerts />
      <Graph />
      <Approvals />
      <Insights events={events} />
      {error && <p style={{ color: "red" }}>{error}</p>}
      <p>Events: {events.length} | Failed: {failed} | Cost: ₹{totalCost.toFixed(2)}</p>
      <table border="1" cellPadding="8" style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr><th>Agent</th><th>Task</th><th>Status</th><th>Tokens</th><th>Cost (₹)</th></tr>
        </thead>
        <tbody>
          {events.map((e, i) => (
            <tr key={i}>
              <td>{e.agent}</td><td>{e.task}</td><td>{e.status}</td>
              <td>{e.tokens}</td><td>{e.cost}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}