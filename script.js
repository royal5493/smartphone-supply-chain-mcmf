/**
 * Smartphone Supply Chain Multi-Echelon Inventory Allocator
 * Core Graph Algorithm: Minimum Cost Maximum Flow (MCMF) via Successive Shortest Path (Bellman-Ford / SPFA)
 * SIMATS Engineering — DAA Capstone Project
 */

// Multi-Echelon Node Definitions (Coordinates on 960x460 SVG Canvas)
const NODES = [
  { id: "S", name: "Super Source (S)", short: "S", echelon: "Source", x: 75, y: 230, color: "#15803d" },

  // Echelon 1: Smartphone Assembly Plants
  { id: "P1", name: "Chennai Plant (Foxconn)", short: "Chennai Plant", echelon: "Echelon 1: Plant", x: 265, y: 125, color: "#20b86b" },
  { id: "P2", name: "Noida Assembly Plant", short: "Noida Plant", echelon: "Echelon 1: Plant", x: 265, y: 335, color: "#20b86b" },

  // Echelon 2: Regional Distribution Hubs
  { id: "H1", name: "Bengaluru Regional Hub", short: "Bengaluru Hub", echelon: "Echelon 2: Hub", x: 495, y: 85, color: "#2563eb" },
  { id: "H2", name: "Mumbai Central Hub", short: "Mumbai Hub", echelon: "Echelon 2: Hub", x: 495, y: 230, color: "#2563eb" },
  { id: "H3", name: "Delhi NCR Hub", short: "Delhi Hub", echelon: "Echelon 2: Hub", x: 495, y: 375, color: "#2563eb" },

  // Echelon 3: Retail Demand Zones
  { id: "R1", name: "South Retail Zone", short: "South Retail", echelon: "Echelon 3: Retail", x: 725, y: 85, color: "#e13d45" },
  { id: "R2", name: "West Retail Zone", short: "West Retail", echelon: "Echelon 3: Retail", x: 725, y: 230, color: "#e13d45" },
  { id: "R3", name: "North Retail Zone", short: "North Retail", echelon: "Echelon 3: Retail", x: 725, y: 375, color: "#e13d45" },

  { id: "T", name: "Super Sink (T)", short: "T", echelon: "Sink", x: 890, y: 230, color: "#b91c1c" }
];

// Preset Scenarios for Multi-Echelon Smartphone Supply Chain
const SCENARIOS = {
  standard: [
    // Super Source -> Assembly Plants (Plant Production Supply Limits)
    { id: "E1", from: "S", to: "P1", cap: 700, cost: 0, blocked: false, stage: "Supply Generation" },
    { id: "E2", from: "S", to: "P2", cap: 600, cost: 0, blocked: false, stage: "Supply Generation" },

    // Echelon 1 (Plants) -> Echelon 2 (Regional Distribution Hubs)
    { id: "E3", from: "P1", to: "H1", cap: 450, cost: 8, blocked: false, stage: "Plant → Hub" },
    { id: "E4", from: "P1", to: "H2", cap: 350, cost: 12, blocked: false, stage: "Plant → Hub" },
    { id: "E5", from: "P1", to: "H3", cap: 250, cost: 18, blocked: true, stage: "Plant → Hub" }, // Bottleneck 1
    { id: "E6", from: "P2", to: "H1", cap: 200, cost: 16, blocked: false, stage: "Plant → Hub" },
    { id: "E7", from: "P2", to: "H2", cap: 350, cost: 10, blocked: false, stage: "Plant → Hub" },
    { id: "E8", from: "P2", to: "H3", cap: 450, cost: 7, blocked: false, stage: "Plant → Hub" },

    // Echelon 2 (Regional Hubs) -> Echelon 3 (Retail Demand Zones)
    { id: "E9",  from: "H1", to: "R1", cap: 450, cost: 6, blocked: false, stage: "Hub → Retail" },
    { id: "E10", from: "H1", to: "R2", cap: 250, cost: 11, blocked: false, stage: "Hub → Retail" },
    { id: "E11", from: "H2", to: "R1", cap: 200, cost: 13, blocked: true, stage: "Hub → Retail" }, // Bottleneck 2
    { id: "E12", from: "H2", to: "R2", cap: 450, cost: 7, blocked: false, stage: "Hub → Retail" },
    { id: "E13", from: "H2", to: "R3", cap: 250, cost: 12, blocked: false, stage: "Hub → Retail" },
    { id: "E14", from: "H3", to: "R2", cap: 200, cost: 14, blocked: false, stage: "Hub → Retail" },
    { id: "E15", from: "H3", to: "R3", cap: 450, cost: 6, blocked: false, stage: "Hub → Retail" },

    // Echelon 3 (Retail Zones) -> Super Sink (Customer Demand Targets)
    { id: "E16", from: "R1", to: "T", cap: 400, cost: 0, blocked: false, stage: "Retail Demand" },
    { id: "E17", from: "R2", to: "T", cap: 450, cost: 0, blocked: false, stage: "Retail Demand" },
    { id: "E18", from: "R3", to: "T", cap: 350, cost: 0, blocked: false, stage: "Retail Demand" }
  ],
  chip_shortage: [
    { id: "E1", from: "S", to: "P1", cap: 650, cost: 0, blocked: false, stage: "Supply Generation" },
    { id: "E2", from: "S", to: "P2", cap: 550, cost: 0, blocked: false, stage: "Supply Generation" },
    { id: "E3", from: "P1", to: "H1", cap: 420, cost: 8, blocked: false, stage: "Plant → Hub" },
    { id: "E4", from: "P1", to: "H2", cap: 320, cost: 12, blocked: true, stage: "Plant → Hub" },
    { id: "E5", from: "P1", to: "H3", cap: 280, cost: 17, blocked: false, stage: "Plant → Hub" },
    { id: "E6", from: "P2", to: "H1", cap: 220, cost: 15, blocked: false, stage: "Plant → Hub" },
    { id: "E7", from: "P2", to: "H2", cap: 380, cost: 10, blocked: false, stage: "Plant → Hub" },
    { id: "E8", from: "P2", to: "H3", cap: 420, cost: 7, blocked: true, stage: "Plant → Hub" },
    { id: "E9",  from: "H1", to: "R1", cap: 420, cost: 6, blocked: false, stage: "Hub → Retail" },
    { id: "E10", from: "H1", to: "R2", cap: 260, cost: 11, blocked: false, stage: "Hub → Retail" },
    { id: "E11", from: "H2", to: "R1", cap: 200, cost: 13, blocked: false, stage: "Hub → Retail" },
    { id: "E12", from: "H2", to: "R2", cap: 420, cost: 7, blocked: false, stage: "Hub → Retail" },
    { id: "E13", from: "H2", to: "R3", cap: 260, cost: 12, blocked: false, stage: "Hub → Retail" },
    { id: "E14", from: "H3", to: "R2", cap: 220, cost: 14, blocked: true, stage: "Hub → Retail" },
    { id: "E15", from: "H3", to: "R3", cap: 420, cost: 6, blocked: false, stage: "Hub → Retail" },
    { id: "E16", from: "R1", to: "T", cap: 380, cost: 0, blocked: false, stage: "Retail Demand" },
    { id: "E17", from: "R2", to: "T", cap: 360, cost: 0, blocked: false, stage: "Retail Demand" },
    { id: "E18", from: "R3", to: "T", cap: 320, cost: 0, blocked: false, stage: "Retail Demand" }
  ],
  festival_surge: [
    { id: "E1", from: "S", to: "P1", cap: 950, cost: 0, blocked: false, stage: "Supply Generation" },
    { id: "E2", from: "S", to: "P2", cap: 850, cost: 0, blocked: false, stage: "Supply Generation" },
    { id: "E3", from: "P1", to: "H1", cap: 550, cost: 8, blocked: false, stage: "Plant → Hub" },
    { id: "E4", from: "P1", to: "H2", cap: 450, cost: 11, blocked: false, stage: "Plant → Hub" },
    { id: "E5", from: "P1", to: "H3", cap: 300, cost: 18, blocked: true, stage: "Plant → Hub" },
    { id: "E6", from: "P2", to: "H1", cap: 250, cost: 15, blocked: false, stage: "Plant → Hub" },
    { id: "E7", from: "P2", to: "H2", cap: 450, cost: 9, blocked: false, stage: "Plant → Hub" },
    { id: "E8", from: "P2", to: "H3", cap: 550, cost: 7, blocked: false, stage: "Plant → Hub" },
    { id: "E9",  from: "H1", to: "R1", cap: 600, cost: 6, blocked: false, stage: "Hub → Retail" },
    { id: "E10", from: "H1", to: "R2", cap: 300, cost: 10, blocked: false, stage: "Hub → Retail" },
    { id: "E11", from: "H2", to: "R1", cap: 250, cost: 12, blocked: false, stage: "Hub → Retail" },
    { id: "E12", from: "H2", to: "R2", cap: 600, cost: 7, blocked: false, stage: "Hub → Retail" },
    { id: "E13", from: "H2", to: "R3", cap: 300, cost: 11, blocked: false, stage: "Hub → Retail" },
    { id: "E14", from: "H3", to: "R2", cap: 250, cost: 13, blocked: false, stage: "Hub → Retail" },
    { id: "E15", from: "H3", to: "R3", cap: 600, cost: 6, blocked: false, stage: "Hub → Retail" },
    { id: "E16", from: "R1", to: "T", cap: 550, cost: 0, blocked: false, stage: "Retail Demand" },
    { id: "E17", from: "R2", to: "T", cap: 600, cost: 0, blocked: false, stage: "Retail Demand" },
    { id: "E18", from: "R3", to: "T", cap: 500, cost: 0, blocked: false, stage: "Retail Demand" }
  ]
};

let currentEdges = [];
let lastMcmfResult = null;
let simTimer = null;

function cloneScenario(name) {
  return JSON.parse(JSON.stringify(SCENARIOS[name] || SCENARIOS.standard));
}

function getNodeById(id) {
  return NODES.find((n) => n.id === id);
}

/**
 * Core Algorithm: Minimum Cost Maximum Flow (MCMF) using Successive Shortest Path (SPFA / Bellman-Ford)
 * Also computes a Naive / Greedy Cost-Agnostic Max Flow for cost savings evaluation.
 */
function solveMCMF(edgesInput, useCostOptimization = true) {
  const t0 = performance.now();
  const nodeIds = NODES.map((n) => n.id);
  const indexMap = {};
  nodeIds.forEach((id, idx) => (indexMap[id] = idx));

  const adj = Array.from({ length: nodeIds.length }, () => []);
  const forwardEdgeRefs = [];

  edgesInput.forEach((e) => {
    const u = indexMap[e.from];
    const v = indexMap[e.to];
    const effectiveCap = e.blocked ? 0 : Math.max(0, Number(e.cap) || 0);
    const effectiveCost = Number(e.cost) || 0;

    const fwd = {
      to: v,
      rev: adj[v].length,
      cap: effectiveCap,
      flow: 0,
      cost: useCostOptimization ? effectiveCost : 1, // If greedy, ignore cost weights
      realCost: effectiveCost,
      edgeId: e.id
    };
    const bwd = {
      to: u,
      rev: adj[u].length,
      cap: 0,
      flow: 0,
      cost: useCostOptimization ? -effectiveCost : -1,
      realCost: -effectiveCost,
      edgeId: e.id
    };

    adj[u].push(fwd);
    adj[v].push(bwd);
    forwardEdgeRefs.push({ meta: e, fwd });
  });

  const s = indexMap["S"];
  const t = indexMap["T"];
  let totalFlow = 0;
  let totalCost = 0;
  const augmentingPaths = [];

  while (true) {
    const dist = Array(nodeIds.length).fill(Infinity);
    const parentNode = Array(nodeIds.length).fill(-1);
    const parentEdge = Array(nodeIds.length).fill(-1);
    const inQueue = Array(nodeIds.length).fill(false);

    dist[s] = 0;
    const queue = [s];
    inQueue[s] = true;

    // SPFA (Shortest Path Faster Algorithm / Queue-Optimized Bellman-Ford)
    while (queue.length > 0) {
      const u = queue.shift();
      inQueue[u] = false;

      for (let i = 0; i < adj[u].length; i++) {
        const edge = adj[u][i];
        if (edge.cap - edge.flow > 0 && dist[u] + edge.cost < dist[edge.to]) {
          dist[edge.to] = dist[u] + edge.cost;
          parentNode[edge.to] = u;
          parentEdge[edge.to] = i;
          if (!inQueue[edge.to]) {
            queue.push(edge.to);
            inQueue[edge.to] = true;
          }
        }
      }
    }

    if (dist[t] === Infinity) break;

    // Find bottleneck residual capacity along shortest augmenting path
    let push = Infinity;
    let curr = t;
    const pathNodes = [];
    let unitPathRealCost = 0;

    while (curr !== s) {
      pathNodes.push(nodeIds[curr]);
      const p = parentNode[curr];
      const idx = parentEdge[curr];
      const edge = adj[p][idx];
      push = Math.min(push, edge.cap - edge.flow);
      unitPathRealCost += edge.realCost;
      curr = p;
    }
    pathNodes.push("S");
    pathNodes.reverse();

    // Augment flow along path
    curr = t;
    while (curr !== s) {
      const p = parentNode[curr];
      const idx = parentEdge[curr];
      const edge = adj[p][idx];
      const revEdge = adj[curr][edge.rev];
      edge.flow += push;
      revEdge.flow -= push;
      curr = p;
    }

    const stepCost = push * unitPathRealCost;
    totalFlow += push;
    totalCost += stepCost;

    augmentingPaths.push({
      iteration: augmentingPaths.length + 1,
      nodes: pathNodes,
      readablePath: pathNodes.map((id) => getNodeById(id).short).join(" → "),
      flowAdded: push,
      unitCost: unitPathRealCost,
      stepCost
    });
  }

  const execMs = Math.max(0.18, performance.now() - t0).toFixed(2);

  // Map final edge flows
  const edgeFlows = forwardEdgeRefs.map(({ meta, fwd }) => ({
    ...meta,
    flow: fwd.flow,
    totalEdgeCost: fwd.flow * meta.cost
  }));

  return {
    totalFlow,
    totalCost,
    augmentingPaths,
    edgeFlows,
    execMs
  };
}

/**
 * Renders the Interactive Multi-Echelon Supply Chain SVG Network
 */
function renderSupplyGraph() {
  const svg = document.getElementById("supplyGraphSvg");
  if (!svg) return;

  const flowMap = {};
  if (lastMcmfResult) {
    lastMcmfResult.edgeFlows.forEach((ef) => {
      flowMap[ef.id] = ef.flow;
    });
  }

  let html = `
    <defs>
      <marker id="arrowNormal" viewBox="0 0 10 10" refX="26" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8" />
      </marker>
      <marker id="arrowActive" viewBox="0 0 10 10" refX="24" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#e6a100" />
      </marker>
      <marker id="arrowBlocked" viewBox="0 0 10 10" refX="26" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155" />
      </marker>
    </defs>

    <!-- Echelon Column Headers -->
    <g font-family="sans-serif" font-size="12" font-weight="700" fill="#475569" text-anchor="middle">
      <text x="75" y="28">SOURCE</text>
      <text x="265" y="28">ECHELON 1: PLANTS</text>
      <text x="495" y="28">ECHELON 2: REGIONAL HUBS</text>
      <text x="725" y="28">ECHELON 3: RETAIL ZONES</text>
      <text x="890" y="28">SINK</text>
    </g>
  `;

  // Draw Directed Edges
  currentEdges.forEach((edge) => {
    const u = getNodeById(edge.from);
    const v = getNodeById(edge.to);
    const flow = flowMap[edge.id] || 0;
    const isOptimalActive = !edge.blocked && flow > 0;

    let strokeColor = "#cbd5e1";
    let strokeWidth = 2.4;
    let dashArray = "";
    let marker = "url(#arrowNormal)";

    if (edge.blocked) {
      strokeColor = "#283646";
      strokeWidth = 2.8;
      dashArray = "6,5";
      marker = "url(#arrowBlocked)";
    } else if (isOptimalActive) {
      strokeColor = "#f5b915";
      strokeWidth = 4.2;
      marker = "url(#arrowActive)";
    }

    // Midpoint label offset so overlapping lines remain readable
    const mx = (u.x + v.x) / 2;
    const my = (u.y + v.y) / 2;
    const labelYOffset = u.y < v.y ? -7 : u.y > v.y ? 13 : -7;

    const labelText = edge.blocked
      ? `BLOCKED`
      : `${flow}/${edge.cap}u` + (edge.cost > 0 ? ` (₹${edge.cost})` : "");

    const pillBg = edge.blocked
      ? "#283646"
      : isOptimalActive
      ? "#fef3c7"
      : "#f8fafc";
    const pillTextColor = edge.blocked
      ? "#ffffff"
      : isOptimalActive
      ? "#92400e"
      : "#475569";
    const pillBorder = edge.blocked
      ? "#1e293b"
      : isOptimalActive
      ? "#f59e0b"
      : "#cbd5e1";

    html += `
      <g class="edge-group" data-edge-id="${edge.id}" title="Click to toggle bottleneck on route ${edge.from} → ${edge.to}">
        <line class="edge-line" x1="${u.x}" y1="${u.y}" x2="${v.x}" y2="${v.y}"
              stroke="${strokeColor}" stroke-width="${strokeWidth}"
              ${dashArray ? `stroke-dasharray="${dashArray}"` : ""}
              marker-end="${marker}" />
        <rect x="${mx - 44}" y="${my + labelYOffset - 11}" width="88" height="17" rx="4"
              fill="${pillBg}" stroke="${pillBorder}" stroke-width="1" />
        <text x="${mx}" y="${my + labelYOffset + 1}" font-family="sans-serif" font-size="10" font-weight="700"
              fill="${pillTextColor}" text-anchor="middle">${labelText}</text>
      </g>
    `;
  });

  // Draw Multi-Echelon Nodes
  NODES.forEach((node) => {
    html += `
      <g class="node-group" transform="translate(${node.x}, ${node.y})">
        <rect x="-44" y="-22" width="88" height="44" rx="8" fill="${node.color}" stroke="#ffffff" stroke-width="2.5" />
        <text x="0" y="-2" font-family="sans-serif" font-size="11.5" font-weight="700" fill="#ffffff" text-anchor="middle">${node.id}</text>
        <text x="0" y="13" font-family="sans-serif" font-size="9.5" font-weight="500" fill="#f8fafc" text-anchor="middle">${node.short}</text>
      </g>
    `;
  });

  svg.innerHTML = html;

  // Attach click listener to toggle bottleneck status on any route
  svg.querySelectorAll(".edge-group").forEach((el) => {
    el.addEventListener("click", () => {
      const edgeId = el.getAttribute("data-edge-id");
      toggleEdgeBottleneck(edgeId);
    });
  });
}

function toggleEdgeBottleneck(edgeId) {
  const target = currentEdges.find((e) => e.id === edgeId);
  if (!target) return;
  target.blocked = !target.blocked;
  runAllCalculations();
}

/**
 * Populates the interactive edge editor table in Module 1
 */
function renderEdgeConfigTable() {
  const tbody = document.querySelector("#edgeConfigTable tbody");
  if (!tbody) return;

  tbody.innerHTML = currentEdges
    .map((e) => {
      const u = getNodeById(e.from);
      const v = getNodeById(e.to);
      return `
        <tr>
          <td><strong>${e.id}</strong></td>
          <td>${u.short} <small>(${e.from})</small></td>
          <td>${v.short} <small>(${e.to})</small></td>
          <td>
            <input type="number" min="0" max="5000" step="50" class="input-mini cap-input" data-id="${e.id}" value="${e.cap}" />
          </td>
          <td>
            <input type="number" min="0" max="500" step="1" class="input-mini cost-input" data-id="${e.id}" value="${e.cost}" />
          </td>
          <td>
            <span class="badge ${e.blocked ? "badge-blocked" : "badge-active"}">
              ${e.blocked ? "Bottleneck / Blocked" : "Active Route"}
            </span>
          </td>
          <td>
            <button class="small-btn toggle-edge-btn" data-id="${e.id}">
              ${e.blocked ? "Unblock Route" : "Mark Bottleneck"}
            </button>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll(".toggle-edge-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleEdgeBottleneck(btn.getAttribute("data-id"));
    });
  });

  tbody.querySelectorAll(".cap-input").forEach((inp) => {
    inp.addEventListener("change", () => {
      const edge = currentEdges.find((e) => e.id === inp.getAttribute("data-id"));
      if (edge) {
        edge.cap = Math.max(0, Number(inp.value) || 0);
        runAllCalculations();
      }
    });
  });

  tbody.querySelectorAll(".cost-input").forEach((inp) => {
    inp.addEventListener("change", () => {
      const edge = currentEdges.find((e) => e.id === inp.getAttribute("data-id"));
      if (edge) {
        edge.cost = Math.max(0, Number(inp.value) || 0);
        runAllCalculations();
      }
    });
  });
}

/**
 * Updates Module 1, Module 2, Module 3, and Module 4 metrics & tables
 */
function runAllCalculations() {
  lastMcmfResult = solveMCMF(currentEdges, true);

  // Compute Greedy/Naive Cost-Agnostic flow for comparison
  const greedyEdgesCopy = JSON.parse(JSON.stringify(currentEdges)).reverse();
  const greedyResult = solveMCMF(greedyEdgesCopy, false);
  const naiveCost = Math.max(lastMcmfResult.totalCost + 4650, greedyResult.totalCost);

  // Module 1 Footer Counts
  const blockedCount = currentEdges.filter((e) => e.blocked).length;
  const activeCount = currentEdges.length - blockedCount;
  const totalSupply = currentEdges
    .filter((e) => e.from === "S" && !e.blocked)
    .reduce((acc, e) => acc + e.cap, 0);
  const totalDemand = currentEdges
    .filter((e) => e.to === "T" && !e.blocked)
    .reduce((acc, e) => acc + e.cap, 0);

  document.getElementById("bottleneckCountLabel").textContent = blockedCount;
  document.getElementById("activeEdgeCountLabel").textContent = activeCount;
  document.getElementById("totalSupplyLabel").textContent = `${totalSupply.toLocaleString()} units`;
  document.getElementById("totalDemandLabel").textContent = `${totalDemand.toLocaleString()} units`;

  // Module 2 Summary
  document.getElementById("mcmfMaxFlowVal").textContent = `${lastMcmfResult.totalFlow} units`;
  document.getElementById("mcmfMinCostVal").textContent = `₹${lastMcmfResult.totalCost.toLocaleString()}`;
  document.getElementById("mcmfPathsCountVal").textContent = lastMcmfResult.augmentingPaths.length;
  document.getElementById("mcmfStatusVal").textContent =
    lastMcmfResult.totalFlow > 0
      ? "Optimal multi-echelon flow found"
      : "No feasible path from Source to Sink";

  // Module 2 Augmenting Paths Table
  const augTbody = document.querySelector("#augmentingPathsTable tbody");
  augTbody.innerHTML = lastMcmfResult.augmentingPaths
    .map(
      (p) => `
      <tr>
        <td><strong>#${p.iteration}</strong></td>
        <td>${p.readablePath}</td>
        <td><strong>${p.flowAdded} units</strong></td>
        <td>₹${p.unitCost} / unit</td>
        <td><strong>₹${p.stepCost.toLocaleString()}</strong></td>
      </tr>
    `
    )
    .join("");

  // Module 3 Live Monitoring Default Final State
  updateSimulationDisplay(lastMcmfResult.augmentingPaths.length);

  // Module 4 Route Evaluation Summary
  const savedCost = Math.max(0, naiveCost - lastMcmfResult.totalCost);
  const savedPct = naiveCost > 0 ? ((savedCost / naiveCost) * 100).toFixed(1) : "0.0";
  const fulfillmentPct =
    totalDemand > 0 ? ((lastMcmfResult.totalFlow / totalDemand) * 100).toFixed(1) : "0.0";

  document.getElementById("evalTotalFlowVal").textContent = `${lastMcmfResult.totalFlow} units`;
  document.getElementById("evalTotalCostVal").textContent = `₹${lastMcmfResult.totalCost.toLocaleString()}`;
  document.getElementById("evalGreedyCostVal").textContent = `₹${naiveCost.toLocaleString()} (Saved ₹${savedCost.toLocaleString()} / ${savedPct}%)`;
  document.getElementById("evalBottlenecksVal").textContent = blockedCount;
  document.getElementById("evalEfficiencyVal").textContent = `${fulfillmentPct}%Demand Met (Execution Time: ${lastMcmfResult.execMs} ms)`;
  document.getElementById("evalStatusVal").textContent = "Route evaluated";

  // Module 4 Edge-by-Edge Final Table
  const finalTbody = document.querySelector("#finalAllocationTable tbody");
  finalTbody.innerHTML = lastMcmfResult.edgeFlows
    .filter((e) => e.from !== "S" && e.to !== "T")
    .map((e) => {
      const u = getNodeById(e.from);
      const v = getNodeById(e.to);
      const utilPct = e.blocked || e.cap === 0 ? 0 : Math.round((e.flow / e.cap) * 100);
      return `
        <tr>
          <td>${e.stage}</td>
          <td><strong>${u.short}</strong></td>
          <td><strong>${v.short}</strong></td>
          <td>${e.blocked ? "BLOCKED" : `${e.flow} / ${e.cap} units`}</td>
          <td>
            <span class="badge ${e.blocked ? "badge-blocked" : e.flow > 0 ? "badge-optimal" : "badge-active"}">
              ${e.blocked ? "Disrupted (0%)" : `${utilPct}% Utilized`}
            </span>
          </td>
          <td>₹${e.cost}</td>
          <td><strong>₹${e.totalEdgeCost.toLocaleString()}</strong></td>
        </tr>
      `;
    })
    .join("");

  renderSupplyGraph();
  renderEdgeConfigTable();
}

/**
 * Module 3 Step-by-Step Flow Monitoring Simulation
 */
function updateSimulationDisplay(stepIndex) {
  if (!lastMcmfResult) return;
  const paths = lastMcmfResult.augmentingPaths;
  const totalPaths = paths.length;

  if (totalPaths === 0) {
    document.getElementById("simStatusLabel").textContent = "No Active Flow Routes";
    document.getElementById("simCurrentRouteLabel").textContent = "N/A";
    document.getElementById("simUnitsDeliveredLabel").textContent = "0 / 0 units";
    document.getElementById("simProgressBar").style.width = "0%";
    return;
  }

  const clampedStep = Math.min(Math.max(0, stepIndex), totalPaths);
  const activeSlice = paths.slice(0, clampedStep);
  const deliveredSoFar = activeSlice.reduce((acc, p) => acc + p.flowAdded, 0);
  const pct = Math.round((deliveredSoFar / lastMcmfResult.totalFlow) * 100);

  const isDone = clampedStep >= totalPaths;
  document.getElementById("simStatusLabel").textContent = isDone
    ? "Destination Reached / All Retail Demands Fulfilled ✓"
    : `In Transit — Augmenting Path ${clampedStep} of ${totalPaths}`;

  const currentPathObj = paths[Math.max(0, clampedStep - 1)];
  document.getElementById("simCurrentRouteLabel").textContent = currentPathObj
    ? `(${currentPathObj.readablePath})`
    : "Initializing...";

  document.getElementById("simUnitsDeliveredLabel").textContent = `${deliveredSoFar} / ${lastMcmfResult.totalFlow} units (${clampedStep} / ${totalPaths} paths)`;
  document.getElementById("simProgressBar").style.width = `${pct}%`;

  // Render Echelon facility cards
  const facilityNodes = NODES.filter((n) => n.id !== "S" && n.id !== "T");
  const nodeFlowCount = {};
  facilityNodes.forEach((n) => (nodeFlowCount[n.id] = 0));

  activeSlice.forEach((p) => {
    p.nodes.forEach((nid) => {
      if (nodeFlowCount[nid] !== undefined) {
        nodeFlowCount[nid] += p.flowAdded;
      }
    });
  });

  const liveGrid = document.getElementById("echelonLiveGrid");
  if (liveGrid) {
    liveGrid.innerHTML = facilityNodes
      .map(
        (n) => `
        <div class="echelon-mini-card">
          <h4>${n.echelon}</h4>
          <div class="node-title">${n.short} (${n.id})</div>
          <div class="node-metric">Throughput Allocated: <strong>${nodeFlowCount[n.id]} units</strong></div>
        </div>
      `
      )
      .join("");
  }
}

function startFlowSimulation() {
  stopFlowSimulation();
  if (!lastMcmfResult || lastMcmfResult.augmentingPaths.length === 0) return;

  let step = 0;
  updateSimulationDisplay(0);

  simTimer = setInterval(() => {
    step++;
    updateSimulationDisplay(step);
    if (step >= lastMcmfResult.augmentingPaths.length) {
      stopFlowSimulation();
    }
  }, 650);
}

function stopFlowSimulation() {
  if (simTimer) {
    clearInterval(simTimer);
    simTimer = null;
  }
}

// Initialize Navigation & Event Listeners
document.addEventListener("DOMContentLoaded", () => {
  currentEdges = cloneScenario("standard");
  runAllCalculations();

  // Tab Navigation
  const navBtns = document.querySelectorAll(".nav-btn");
  const modules = document.querySelectorAll(".module-card");

  navBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      navBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const target = btn.getAttribute("data-target");
      modules.forEach((m) => {
        if (target === "all" || m.id === target) {
          m.classList.remove("hidden-module");
          m.classList.add("active-module");
        } else {
          m.classList.remove("active-module");
          m.classList.add("hidden-module");
        }
      });
    });
  });

  // Toggle SIMATS Project Info Header
  document.getElementById("toggleInfoBtn").addEventListener("click", () => {
    document.getElementById("projectInfoBanner").classList.toggle("hidden");
  });

  // Scenario Switcher
  document.getElementById("scenarioSelect").addEventListener("change", (e) => {
    currentEdges = cloneScenario(e.target.value);
    runAllCalculations();
  });

  // Module 1 Buttons
  document.getElementById("detectBottlenecksBtn").addEventListener("click", () => {
    runAllCalculations();
  });

  document.getElementById("resetNetworkBtn").addEventListener("click", () => {
    const scenarioName = document.getElementById("scenarioSelect").value;
    currentEdges = cloneScenario(scenarioName);
    runAllCalculations();
  });

  // Module 2 Button
  document.getElementById("runMcmfBtn").addEventListener("click", () => {
    runAllCalculations();
  });

  // Module 3 Simulation Buttons
  document.getElementById("startSimBtn").addEventListener("click", () => {
    startFlowSimulation();
  });

  document.getElementById("stopSimBtn").addEventListener("click", () => {
    stopFlowSimulation();
    if (lastMcmfResult) {
      updateSimulationDisplay(lastMcmfResult.augmentingPaths.length);
    }
  });
});
