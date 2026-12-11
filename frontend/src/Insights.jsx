import { useState } from "react";

const TEAMS = { "finance-bot": "Finance", "hr-bot": "HR", "it-bot": "IT", "support-bot": "Support" };

export default function Insights({ events }) {
  const [agent, setAgent] = useState("finance-bot");

  const breakdown = (title, keyOf) => {
    const totals = {};
    events.forEach((e) => (totals[keyOf(e)] = (totals[keyOf(e)] || 0) + e.cost));
    return (
      <div>
        <h3>Cost by {title}</h3>
        {Object.entries(totals)
          .sort((a, b) => b[1] - a[1])
          .map(([name, cost]) => (
            <p key={name}>{name}: ₹{cost.toFixed(2)}</p>
          ))}
      </div>
    );
  };

  const steps = events.filter((e) => e.agent === agent).reverse();

  return (
    <section>
      <div style={{ display: "flex", justifyContent: "space-around" }}>
        {breakdown("agent", (e) => e.agent)}
        {breakdown("team", (e) => TEAMS[e.agent] || "Other")}
        {breakdown("task", (e) => e.task)}
      </div>

      <h2>Replay log</h2>
      <select value={agent} onChange={(e) => setAgent(e.target.value)}>
        {Object.keys(TEAMS).map((name) => <option key={name}>{name}</option>)}
      </select>
      <div style={{ maxHeight: 250, overflow: "auto" }}>
        {steps.map((e, i) => (
          <p key={e.id}>
            Step {i + 1}: {e.task}, {e.status}, {e.tokens} tokens ({e.time} UTC)
          </p>
        ))}
      </div>
    </section>
  );
}