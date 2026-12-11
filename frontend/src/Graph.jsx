import { useEffect, useState } from "react";
import { ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default function Graph() {
  const [calls, setCalls] = useState([]);

  useEffect(() => {
    const timer = setInterval(() => {
      fetch(`${API}/graph`)
        .then((res) => (res.ok ? res.json() : []))
        .then(setCalls)
        .catch(() => {});
    }, 3000);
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
    return { id: n, data: { label: n }, position: { x: depth[n] * 250, y: row * 90 } };
  });
  const edges = calls.map((c) => ({
    id: `${c.caller}-${c.callee}`,
    source: c.caller,
    target: c.callee,
    label: String(c.count),
    animated: true,
  }));

  return (
    <div style={{ height: 350, color: "black", background: "white" }}>
      {nodes.length > 0 && <ReactFlow nodes={nodes} edges={edges} fitView />}
    </div>
  );
}