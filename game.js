(() => {
  "use strict";

  const GATE_LABELS = ["CLOSED", "HALF", "OPEN"];
  const GATE_WEIGHTS = [0, 0.5, 1.0];

  /**
   * 5 handcrafted Easy Logic levels.
   * Each node has x,y in a 900x500 coordinate space.
   * `inflow`: monsoon rain entering directly into the terrace.
   * `limit`: maximum safe manometer pressure before a blowout occurs.
   */
  const LEVELS = [
    {
      title: "First Drizzle",
      hint: "Open the upper sluice gate to let pressure escape to the spillway.",
      nodes: [
        { id: "T1", name: "Cloud Basin", role: "inflow", x: 450, y: 110, inflow: 60, limit: 80 },
        { id: "T2", name: "Stone Step", role: "terrace", x: 450, y: 270, inflow: 0, limit: 75 },
        { id: "D1", name: "Main Spillway", role: "drain", x: 450, y: 425, inflow: 0, limit: 90 }
      ],
      gates: [
        { id: "G1", from: "T1", to: "T2", state: 0 },
        { id: "G2", from: "T2", to: "D1", state: 2 }
      ],
      baseRetain: 25
    },
    {
      title: "Split Ridge",
      hint: "One spillway isn't enough—split the flow between both drains.",
      nodes: [
        { id: "T1", name: "Ridge Peak", role: "inflow", x: 450, y: 105, inflow: 90, limit: 85 },
        { id: "T2", name: "West Basin", role: "terrace", x: 260, y: 265, inflow: 0, limit: 60 },
        { id: "T3", name: "East Basin", role: "terrace", x: 640, y: 265, inflow: 0, limit: 60 },
        { id: "D1", name: "West Spill", role: "drain", x: 260, y: 425, inflow: 0, limit: 70 },
        { id: "D2", name: "East Spill", role: "drain", x: 640, y: 425, inflow: 0, limit: 70 }
      ],
      gates: [
        { id: "G1", from: "T1", to: "T2", state: 2 },
        { id: "G2", from: "T1", to: "T3", state: 0 },
        { id: "G3", from: "T2", to: "D1", state: 2 },
        { id: "G4", from: "T3", to: "D2", state: 2 }
      ],
      baseRetain: 20
    },
    {
      title: "Twin Clouds",
      hint: "Route both monsoon inflows through the center so no drain overloads.",
      nodes: [
        { id: "T1", name: "North Cloud", role: "inflow", x: 280, y: 100, inflow: 65, limit: 70 },
        { id: "T2", name: "South Cloud", role: "inflow", x: 620, y: 100, inflow: 65, limit: 70 },
        { id: "T3", name: "West Pool", role: "terrace", x: 200, y: 265, inflow: 0, limit: 60 },
        { id: "T4", name: "Center Pool", role: "terrace", x: 450, y: 265, inflow: 0, limit: 65 },
        { id: "T5", name: "East Pool", role: "terrace", x: 700, y: 265, inflow: 0, limit: 60 },
        { id: "D1", name: "Left Drain", role: "drain", x: 260, y: 425, inflow: 0, limit: 75 },
        { id: "D2", name: "Right Drain", role: "drain", x: 640, y: 425, inflow: 0, limit: 75 }
      ],
      gates: [
        { id: "G1", from: "T1", to: "T3", state: 2 },
        { id: "G2", from: "T1", to: "T4", state: 0 },
        { id: "G3", from: "T2", to: "T4", state: 0 },
        { id: "G4", from: "T2", to: "T5", state: 2 },
        { id: "G5", from: "T3", to: "D1", state: 2 },
        { id: "G6", from: "T4", to: "D1", state: 0 },
        { id: "G7", from: "T4", to: "D2", state: 0 },
        { id: "G8", from: "T5", to: "D2", state: 2 }
      ],
      baseRetain: 18
    },
    {
      title: "Staggered Basin",
      hint: "Use a HALF gate on the small terrace to prevent a blowout.",
      nodes: [
        { id: "T1", name: "Upper Tank", role: "inflow", x: 450, y: 100, inflow: 100, limit: 80 },
        { id: "T2", name: "Small Step", role: "terrace", x: 245, y: 260, inflow: 0, limit: 45 },
        { id: "T3", name: "Deep Step", role: "terrace", x: 655, y: 260, inflow: 0, limit: 85 },
        { id: "D1", name: "River Gate", role: "drain", x: 450, y: 425, inflow: 0, limit: 110 }
      ],
      gates: [
        { id: "G1", from: "T1", to: "T2", state: 2 },
        { id: "G2", from: "T1", to: "T3", state: 2 },
        { id: "G3", from: "T2", to: "D1", state: 2 },
        { id: "G4", from: "T3", to: "D1", state: 2 }
      ],
      baseRetain: 16
    },
    {
      title: "Grand Monsoon",
      hint: "Balance all three tiers to keep every manometer in the safe zone.",
      nodes: [
        { id: "T1", name: "West Peak", role: "inflow", x: 270, y: 95, inflow: 80, limit: 75 },
        { id: "T2", name: "East Peak", role: "inflow", x: 630, y: 95, inflow: 80, limit: 75 },
        { id: "T3", name: "West Terrace", role: "terrace", x: 185, y: 260, inflow: 0, limit: 65 },
        { id: "T4", name: "Heart Terrace", role: "terrace", x: 450, y: 260, inflow: 0, limit: 65 },
        { id: "T5", name: "East Terrace", role: "terrace", x: 715, y: 260, inflow: 0, limit: 65 },
        { id: "D1", name: "Delta A", role: "drain", x: 215, y: 425, inflow: 0, limit: 70 },
        { id: "D2", name: "Delta B", role: "drain", x: 450, y: 425, inflow: 0, limit: 70 },
        { id: "D3", name: "Delta C", role: "drain", x: 685, y: 425, inflow: 0, limit: 70 }
      ],
      gates: [
        { id: "G1", from: "T1", to: "T3", state: 2 },
        { id: "G2", from: "T1", to: "T4", state: 0 },
        { id: "G3", from: "T2", to: "T4", state: 0 },
        { id: "G4", from: "T2", to: "T5", state: 2 },
        { id: "G5", from: "T3", to: "D1", state: 2 },
        { id: "G6", from: "T4", to: "D1", state: 0 },
        { id: "G7", from: "T4", to: "D2", state: 1 },
        { id: "G8", from: "T4", to: "D3", state: 0 },
        { id: "G9", from: "T5", to: "D3", state: 2 }
      ],
      baseRetain: 15
    }
  ];

  // State
  let currentLevelIdx = 0;
  let completedLevels = new Set();
  let gateStates = {};
  let soundEnabled = true;
  let audioCtx = null;

  // DOM refs
  const pipesSvg = document.getElementById("pipesSvg");
  const nodesLayer = document.getElementById("nodesLayer");
  const gatesLayer = document.getElementById("gatesLayer");
  const levelTag = document.getElementById("levelTag");
  const levelTitle = document.getElementById("levelTitle");
  const levelHint = document.getElementById("levelHint");
  const levelDots = document.getElementById("levelDots");
  const statusText = document.getElementById("statusText");
  const runBtn = document.getElementById("runBtn");
  const nextBtn = document.getElementById("nextBtn");
  const resetBtn = document.getElementById("resetBtn");
  const soundBtn = document.getElementById("soundBtn");

  function playTone(freq, duration = 0.12, type = "sine", vol = 0.06) {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (_) {
      // Ignore audio errors when blocked
    }
  }

  function loadLevel(idx) {
    currentLevelIdx = idx;
    const level = LEVELS[idx];
    gateStates = {};
    level.gates.forEach((g) => {
      gateStates[g.id] = g.state;
    });

    levelTag.textContent = `Level ${idx + 1} / ${LEVELS.length}`;
    levelTitle.textContent = level.title;
    levelHint.textContent = level.hint;
    nextBtn.classList.add("hidden");

    renderLevelDots();
    renderBoard();
    updatePreview();
  }

  function renderLevelDots() {
    levelDots.innerHTML = "";
    LEVELS.forEach((_, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-dot";
      if (idx === currentLevelIdx) btn.classList.add("active");
      if (completedLevels.has(idx)) btn.classList.add("done");
      btn.textContent = String(idx + 1);
      btn.title = LEVELS[idx].title;
      btn.addEventListener("click", () => {
        playTone(420, 0.06);
        loadLevel(idx);
      });
      levelDots.appendChild(btn);
    });
  }

  function renderBoard() {
    const level = LEVELS[currentLevelIdx];
    const nodeMap = Object.fromEntries(level.nodes.map((n) => [n.id, n]));

    // Render SVG Pipes
    pipesSvg.innerHTML = "";
    level.gates.forEach((g) => {
      const a = nodeMap[g.from];
      const b = nodeMap[g.to];
      const midY = (a.y + b.y) / 2;
      const d = `M ${a.x} ${a.y} C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;

      const bgPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
      bgPath.setAttribute("d", d);
      bgPath.setAttribute("class", "pipe-bg");
      pipesSvg.appendChild(bgPath);

      const flowPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
      flowPath.setAttribute("d", d);
      flowPath.setAttribute("class", "pipe-flow");
      flowPath.setAttribute("data-gate", g.id);
      pipesSvg.appendChild(flowPath);
    });

    // Render Terrace Nodes
    nodesLayer.innerHTML = "";
    level.nodes.forEach((n) => {
      const el = document.createElement("div");
      el.className = `terrace ${n.role}`;
      el.style.left = `${(n.x / 900) * 100}%`;
      el.style.top = `${(n.y / 500) * 100}%`;
      el.dataset.node = n.id;

      const roleLabel =
        n.role === "inflow"
          ? `Rain +${n.inflow}`
          : n.role === "drain"
          ? "Spillway"
          : "Terrace";

      el.innerHTML = `
        <div class="gauge-tube">
          <div class="gauge-fill" data-fill="${n.id}"></div>
          <div class="gauge-limit" style="bottom: ${Math.min(92, (n.limit / 110) * 100)}%"></div>
        </div>
        <div class="terrace-meta">
          <div class="terrace-name">${n.name}</div>
          <div class="terrace-sub">${roleLabel}</div>
          <div class="terrace-reading">
            <span data-val="${n.id}">0</span><small> / ${n.limit}</small>
          </div>
        </div>
      `;
      nodesLayer.appendChild(el);
    });

    // Render Sluice Gate Buttons
    gatesLayer.innerHTML = "";
    level.gates.forEach((g) => {
      const a = nodeMap[g.from];
      const b = nodeMap[g.to];
      const gx = (a.x + b.x) / 2;
      const gy = (a.y + b.y) / 2;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gate-btn";
      btn.dataset.gate = g.id;
      btn.style.left = `${(gx / 900) * 100}%`;
      btn.style.top = `${(gy / 500) * 100}%`;
      btn.addEventListener("click", () => cycleGate(g.id));
      gatesLayer.appendChild(btn);
    });
  }

  function cycleGate(gateId) {
    gateStates[gateId] = (gateStates[gateId] + 1) % 3;
    const tones = [220, 360, 520];
    playTone(tones[gateStates[gateId]], 0.08, "triangle");
    nextBtn.classList.add("hidden");
    updatePreview();
  }

  /**
   * Computes pressure on each terrace from top to bottom.
   * Closed outgoing gates trap water in the upper terrace, raising its pressure!
   */
  function computePressures() {
    const level = LEVELS[currentLevelIdx];
    const received = {};
    const pressure = {};
    level.nodes.forEach((n) => {
      received[n.id] = n.inflow || 0;
      pressure[n.id] = 0;
    });

    const outgoing = {};
    level.nodes.forEach((n) => (outgoing[n.id] = []));
    level.gates.forEach((g) => outgoing[g.from].push(g));

    // Process top-to-bottom by y coordinate
    const sorted = [...level.nodes].sort((a, b) => a.y - b.y);
    sorted.forEach((n) => {
      const totalIn = received[n.id];
      const outs = outgoing[n.id];
      if (!outs.length) {
        pressure[n.id] = Math.round(totalIn);
        return;
      }

      const weightSum = outs.reduce((acc, g) => acc + GATE_WEIGHTS[gateStates[g.id]], 0);
      if (weightSum === 0) {
        // Completely blocked: full pressure trapped in this terrace
        pressure[n.id] = Math.round(totalIn * 1.15);
      } else {
        // Small retained head + proportional downstream flow
        const retainFactor = Math.max(0.12, (level.baseRetain / 100) * (1.2 / Math.max(0.5, weightSum)));
        pressure[n.id] = Math.round(totalIn * retainFactor + 8);
        outs.forEach((g) => {
          const w = GATE_WEIGHTS[gateStates[g.id]];
          if (w > 0) {
            received[g.to] += totalIn * (w / weightSum);
          }
        });
      }
    });

    return pressure;
  }

  function updatePreview() {
    const level = LEVELS[currentLevelIdx];
    const pressures = computePressures();

    // Update gates & flow pipes
    level.gates.forEach((g) => {
      const st = gateStates[g.id];
      const btn = gatesLayer.querySelector(`[data-gate="${g.id}"]`);
      if (btn) {
        btn.className = `gate-btn state-${st}`;
        btn.textContent = GATE_LABELS[st];
      }
      const pipe = pipesSvg.querySelector(`[data-gate="${g.id}"]`);
      if (pipe) {
        pipe.classList.remove("half", "open");
        if (st === 1) pipe.classList.add("half");
        if (st === 2) pipe.classList.add("open");
      }
    });

    let dangerCount = 0;
    let warnCount = 0;

    level.nodes.forEach((n) => {
      const p = pressures[n.id];
      const ratio = p / n.limit;
      const card = nodesLayer.querySelector(`[data-node="${n.id}"]`);
      const fill = nodesLayer.querySelector(`[data-fill="${n.id}"]`);
      const val = nodesLayer.querySelector(`[data-val="${n.id}"]`);

      if (val) val.textContent = String(p);
      if (fill) {
        fill.style.height = `${Math.min(100, (p / 110) * 100)}%`;
        fill.classList.remove("warn", "danger");
        if (ratio > 1) fill.classList.add("danger");
        else if (ratio >= 0.82) fill.classList.add("warn");
      }
      if (card) {
        card.classList.remove("status-warn", "status-danger");
        if (ratio > 1) {
          card.classList.add("status-danger");
          dangerCount++;
        } else if (ratio >= 0.82) {
          card.classList.add("status-warn");
          warnCount++;
        }
      }
    });

    if (dangerCount > 0) {
      statusText.className = "status-text danger";
      statusText.textContent = `Blowout risk on ${dangerCount} terrace${dangerCount > 1 ? "s" : ""}! Adjust sluices.`;
    } else if (warnCount > 0) {
      statusText.className = "status-text warn";
      statusText.textContent = `High warning pressure, but still below blowout limit.`;
    } else {
      statusText.className = "status-text safe";
      statusText.textContent = `All manometers balanced in the Safe Zone! Ready to release surge.`;
    }

    return { dangerCount, warnCount };
  }

  function releaseSurge() {
    const { dangerCount } = updatePreview();
    if (dangerCount > 0) {
      playTone(130, 0.35, "sawtooth", 0.08);
      statusText.className = "status-text danger";
      statusText.textContent = "PRESSURE BLOWOUT! Lower the red manometer(s) and try again.";
      return;
    }

    completedLevels.add(currentLevelIdx);
    renderLevelDots();
    playTone(523.25, 0.14, "sine", 0.07);
    setTimeout(() => playTone(659.25, 0.16, "sine", 0.07), 110);
    setTimeout(() => playTone(783.99, 0.25, "sine", 0.08), 220);

    if (currentLevelIdx < LEVELS.length - 1) {
      statusText.className = "status-text safe";
      statusText.textContent = "Surge contained! Zero blowouts. Proceed to the next terrace.";
      nextBtn.classList.remove("hidden");
    } else {
      statusText.className = "status-text safe";
      statusText.textContent = "All 5 levels cleared! Master of the Monsoon Manometer.";
      nextBtn.classList.add("hidden");
    }
  }

  runBtn.addEventListener("click", releaseSurge);
  nextBtn.addEventListener("click", () => {
    if (currentLevelIdx < LEVELS.length - 1) {
      loadLevel(currentLevelIdx + 1);
    }
  });
  resetBtn.addEventListener("click", () => {
    playTone(300, 0.08);
    loadLevel(currentLevelIdx);
  });
  soundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundBtn.textContent = soundEnabled ? "🔊 Sound On" : "🔇 Sound Off";
  });

  // Subtle ambient rain animation
  const canvas = document.getElementById("rainCanvas");
  const ctx = canvas.getContext("2d");
  let drops = [];

  function resizeRain() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    drops = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: 12 + Math.random() * 16,
      speed: 4 + Math.random() * 5
    }));
  }

  function animateRain() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(140, 210, 235, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const d of drops) {
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 2, d.y + d.len);
      d.y += d.speed;
      d.x -= 0.4;
      if (d.y > canvas.height) {
        d.y = -20;
        d.x = Math.random() * (canvas.width + 60);
      }
    }
    ctx.stroke();
    requestAnimationFrame(animateRain);
  }

  window.addEventListener("resize", resizeRain);
  resizeRain();
  animateRain();
  loadLevel(0);
})();
