# Smartphone Supply Chain Multi-Echelon Inventory Allocator Using Graph Algorithms and Minimum Cost Maximum Flow

An interactive web-based optimization system that models a multi-echelon smartphone supply chain as a directed capacitated flow network and computes the optimal inventory allocation using the **Minimum Cost Maximum Flow (MCMF)** algorithm.

### Live Demo
- **Website:** https://royal5493.github.io/smartphone-supply-chain-mcmf/

---

## Project Overview

Modern smartphone supply chains operate across multiple interconnected tiers (**echelons**):
1. **Echelon 1 — Assembly & Manufacturing Plants:** High-volume production facilities with fixed supply capacities.
2. **Echelon 2 — Regional Distribution Hubs:** Intermediate warehousing and cross-docking hubs that consolidate and route inventory across regions.
3. **Echelon 3 — Retail Demand Zones:** Customer-facing regional markets with specific inventory demand targets.

Traditional greedy allocation approaches often route inventory through high-cost corridors or bottlenecked hubs, causing regional stockouts and inflated logistics costs. This application models the supply chain as a directed graph $G = (V, E)$ with edge capacities $c(u, v)$ and unit transportation costs $w(u, v)$, solving for the maximum possible demand fulfillment at the minimum total transportation cost.

---

## Key Features & Modules

- **Module 1: Multi-Echelon Supply Chain Network & Bottleneck Detection**
  - Interactive directed graph connecting **Super Source ($S$)** $\rightarrow$ **Assembly Plants** $\rightarrow$ **Regional Hubs** $\rightarrow$ **Retail Demand Zones** $\rightarrow$ **Super Sink ($T$)**.
  - Click any route or use the table editor to toggle route bottlenecks/disruptions and customize edge capacities or per-unit shipping costs.
  - Built-in preset scenarios (*Standard Smartphone Launch*, *Chip & Port Bottleneck*, and *Festival Surge High-Capacity Allocation*).
- **Module 2: Minimum Cost Maximum Flow (MCMF) Optimal Inventory Allocation**
  - Executes the **Successive Shortest Path (Bellman-Ford / SPFA)** algorithm on the residual network.
  - Computes **Maximum Flow Allocated**, **Minimum Total Cost**, and displays a complete iteration-by-iteration log of least-cost augmenting paths.
- **Module 3: Multi-Echelon Inventory Flow Monitoring**
  - Step-by-step shipment simulation across the computed augmenting paths with a real-time progress bar and facility-level throughput cards.
- **Module 4: Route & Cost Evaluation**
  - Benchmarks the MCMF optimal allocation against a cost-agnostic greedy flow baseline, displaying cost savings, bottleneck routes avoided, demand fulfillment percentage, and edge-by-edge capacity utilization.

---

## Algorithm & Complexity

- **Network Model:** Directed weighted capacitated graph $G = (V, E)$ with residual reverse edges $(v, u)$ having capacity $0$ and cost $-w(u, v)$.
- **Algorithm:** Successive Shortest Path using Queue-Optimized Bellman-Ford (SPFA) to find minimum-cost augmenting paths from $S$ to $T$ in the residual graph.
- **Time Complexity:** $O(V \cdot E \cdot K)$, where $K$ is the number of augmenting path iterations (bounded by $O(V \cdot E \cdot F)$ for total flow $F$).

---

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Visualization:** Interactive SVG Directed Flow Network Canvas
