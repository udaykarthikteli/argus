import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const style = { approved: "ok", rejected: "bad", pending: "wait" };

export default function Approvals() {
  const [items, setItems] = useState([]);

  const load = () =>
    fetch(`${API}/approvals`)
      .then((res) => (res.ok ? res.json() : []))
      .then(setItems)
      .catch(() => {});

  useEffect(() => {
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, []);

  const decide = (id, decision) =>
    fetch(`${API}/approvals/${id}/${decision}`, { method: "POST" }).then(load);

  return (
    <section className="card">
      <h2>Needs your approval</h2>
      {items.length === 0 && <p>Nothing waiting</p>}
      {items.map((a) => (
        <div className="row" key={a.id}>
          <span style={{ flex: 1 }}><b>{a.agent}</b>: {a.action}</span>
          {a.decision === "pending" ? (
            <>
              <button className="yes" onClick={() => decide(a.id, "approved")}>Approve</button>
              <button onClick={() => decide(a.id, "rejected")}>Reject</button>
            </>
          ) : (
            <span className={`pill ${style[a.decision]}`}>{a.decision}</span>
          )}
        </div>
      ))}
    </section>
  );
}