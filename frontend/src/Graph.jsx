import { useEffect, useState } from "react";
import { ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const nodeStyle = { background: "#f1f0ff", color: "#1b2140", border: "1.5px solid #5b5bd6", borderRadius: 12, padding: 8, fontSize: 13, fontWeight: 600 };

export default function Graph() {
  const [calls, setCalls] = useState([]);

  useEffect(() => {
    const load = () =>
      fetch(`${API}/graph`)
        .then((res) => (res.ok ? res.json() : []))
        .then(setCalls)
        .catch(() => {});
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, []);

  const names = [...new Set(calls.flatMap((c) => [c.caller, c.callee]))].sort();
  const depth = Object.fromEntries(names.map((n) => [n, 0]));
  names.forEach(() =>
    calls.forEach((c) => (depth[c.callee] = Math.max(depth[c.callee], depth[c.caller] + 1)))
  );

  const rows = {};
  const nodes = names.map((n) => {
    const row = (rows[depth[n]] = (rows[depth[n]] ?? -1) + 1);
    return {
      id: n, data: { label: n }, style: nodeStyle,
      sourcePosition: "right", targetPosition: "left",
      position: { x: depth[n] * 230, y: row * 80 },
    };
  });
    const edges = calls.map((c) => ({
    id: `${c.caller}-${c.callee}`, source: c.caller, target: c.callee,
    label: String(c.count), style: { stroke: "#16a39a", strokeWidth: 2 },
    labelStyle: { fill: "#1b2140", fontWeight: 700 },
    labelBgStyle: { fill: "#ffffff" }, labelBgPadding: [6, 3], labelBgBorderRadius: 6,
  }));

  return (
    <section className="card">
      <h2>Lineage</h2>
      <div style={{ height: 300 }}>
        {nodes.length > 0 ? <ReactFlow nodes={nodes} edges={edges} fitView colorMode="light" /> : <p>No calls yet</p>}
      </div>
    </section>
  );
}