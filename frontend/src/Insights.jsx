import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const TEAMS = { "finance-bot": "Finance", "hr-bot": "HR", "it-bot": "IT", "support-bot": "Support" };

function Breakdown({ title, events, keyOf }) {
  const totals = {};
  events.forEach((e) => (totals[keyOf(e)] = (totals[keyOf(e)] || 0) + e.cost));
  const list = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const max = list.length ? list[0][1] : 1;
  return (
    <>
      <h3>By {title}</h3>
      {list.map(([name, cost]) => (
        <div className="bar" key={name}>
          <span>{name}</span>
          <i><u style={{ width: `${(cost / max) * 100}%` }} /></i>
          <b>₹{cost.toFixed(2)}</b>
        </div>
      ))}
    </>
  );
}

export default function Insights({ events }) {
  const [agent, setAgent] = useState("finance-bot");
  const [detail, setDetail] = useState(null);
  const steps = events.filter((e) => e.agent === agent).slice(0, 20).reverse();

  const open = (id) =>
    fetch(`${API}/events/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setDetail)
      .catch(() => {});

  return (
    <>
      <section className="card">
        <h2>Spend</h2>
        <Breakdown title="agent" events={events} keyOf={(e) => e.agent} />
        <Breakdown title="team" events={events} keyOf={(e) => TEAMS[e.agent] || "Other"} />
        <Breakdown title="task" events={events} keyOf={(e) => e.task} />
      </section>

      <section className="card">
        <h2>Replay log</h2>
        <select value={agent} onChange={(e) => { setAgent(e.target.value); setDetail(null); }}>
          {Object.keys(TEAMS).map((name) => <option key={name}>{name}</option>)}
        </select>
        <div className="steps">
          {steps.map((e, i) => (
            <button className="step" key={e.id} onClick={() => open(e.id)}>
              <b>Step {i + 1}</b>: {e.task}, {e.status}, {e.tokens} tokens ({String(e.time).slice(11, 19)} UTC)
            </button>
          ))}
        </div>
        {detail && (
          <div className="detail">
            <b>Input</b>{"\n"}{detail.prompt || "Not recorded"}{"\n\n"}
            <b>Output</b>{"\n"}{detail.response || "Not recorded"}
          </div>
        )}
      </section>
    </>
  );
}