import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default function Approvals() {
  const [items, setItems] = useState([]);

  const load = () =>
    fetch(`${API}/approvals`)
      .then((res) => (res.ok ? res.json() : []))
      .then(setItems)
      .catch(() => {});

  useEffect(() => {
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, []);

  const decide = (id, decision) =>
    fetch(`${API}/approvals/${id}/${decision}`, { method: "POST" }).then(load);

  return (
    <section>
      <h2>Approvals</h2>
      {items.map((a) => (
        <p key={a.id}>
          #{a.id} {a.agent}: {a.action} ({a.decision}){" "}
          {a.decision === "pending" && (
            <>
              <button onClick={() => decide(a.id, "approved")}>Approve</button>{" "}
              <button onClick={() => decide(a.id, "rejected")}>Reject</button>
            </>
          )}
        </p>
      ))}
    </section>
  );
}