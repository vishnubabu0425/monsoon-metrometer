# MONSOON MANOMETER — Phase 1: Game Concept and Planning

## 1. Game Identity
- **Title:** MONSOON MANOMETER
- **Genre:** Logic / Puzzle
- **Difficulty:** Easy (accessible, forgiving, clear visual feedback, live pressure preview)
- **Platform:** Web Browser (HTML5 / CSS3 / Vanilla JavaScript — zero dependencies)

## 2. Core Mechanic: Terrace-Sluice Manometer
Players manage a stepped hillside of interconnected stone terraces fed by monsoon rainfall.
- **Terraces:** Each terrace holds water and is connected to lower terraces or bottom spillway drains.
- **Sluice Gates:** Adjustable brass gates sit between terraces. Clicking a gate cycles its flow state:
  - `CLOSED` (0 flow)
  - `HALF` (partial flow — splits water evenly)
  - `OPEN` (full flow)
- **Manometers:** Every terrace features a glass-and-brass vertical manometer gauge showing its current water pressure relative to three zones:
  - **Green (Safe):** Optimal operating pressure.
  - **Amber (Warning):** Near capacity; monitor closely.
  - **Red (Blowout):** Exceeding this line ruptures the terrace wall.

## 3. Primary Objective
**Prevent pressure blowouts.**
Configure the terrace sluice gates so that monsoon inflow is distributed evenly across the lower terraces and safely vented through the bottom spillways. Keep every manometer below its red blowout threshold to complete each level.

## 4. Easy-Difficulty Design Principles
- **Live Forecast Preview:** While planning (before releasing the surge), manometer needles/columns show the projected steady-state pressure so players can reason logically without guessing.
- **Clear Color Coding:** Immediate green / amber / red feedback on every gauge and glowing flow indicators on open gates.
- **Instant Reset & No Harsh Penalties:** Players can tweak gates and retry any level immediately.
- **Progressive 5-Level Curve:**
  1. *First Drizzle* — 2 tiers, learning to open a single sluice path.
  2. *Split Ridge* — Routing one heavy peak into two lower basins.
  3. *Twin Clouds* — Balancing two upper inflows across three middle terraces.
  4. *Staggered Basin* — Using `HALF` gates to prevent overloading a small terrace.
  5. *Grand Monsoon* — Full 3-tier cascade with multiple spillways.
