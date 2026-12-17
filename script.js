/* ---------- content: edit these arrays ---------- */
const SERVICES = [
  { num: "01", title: "SQL & data querying",        desc: "Writing SQL in Snowflake to pull and combine the exact data your team needs." },
  { num: "02", title: "Dashboards & reporting",     desc: "Power BI and Excel reports that are accurate, up to date, and easy to read." },
  { num: "03", title: "Data cleaning & validation", desc: "Catching errors and duplicates with Power Query before they reach a report." },
  { num: "04", title: "Data governance",            desc: "Data dictionaries, access rules, and privacy guidelines that keep data trustworthy." },
  { num: "05", title: "SOPs & documentation",       desc: "Clear, step-by-step procedures so processes run the same way every time." },
  { num: "06", title: "Workflow automation",        desc: "Power Automate, Zapier, n8n, and Playwright flows that take the repetitive steps out of your process." },
  { num: "07", title: "Data request management",    desc: "Tracking requests from intake to delivery so nothing gets lost or delayed." },
  { num: "08", title: "Training & support",         desc: "Walking teams through dashboards, datasets, and tools so they can use them on their own." }
];

const STACK = [
  { label: "DATABASES & CODE",         tools: ["SQL", "Snowflake", "Python", "R"] },
  { label: "BI & DASHBOARDS",          tools: ["Power BI", "DAX", "Domo", "Tableau"] },
  { label: "SPREADSHEETS & REPORTING", tools: ["Excel", "Power Query", "PivotTables", "Google Sheets"] },
  { label: "AUTOMATION & AI",          tools: ["Power Automate", "Zapier", "n8n", "Playwright", "Claude Code", "GPT-based AI tools"] },
  { label: "DATA GOVERNANCE",          tools: ["Data Dictionary", "SOPs", "Data Privacy", "Data Management"] },
  { label: "CLOUD",                    tools: ["AWS"] },
  { label: "TICKETING & PROJECTS",     tools: ["TeamDynamix", "Monday.com", "HubSpot"] },
  { label: "COMMUNICATION",            tools: ["Microsoft Teams", "Slack", "Google Workspace", "Zoom"] }
];

const PHRASES = ["Chezza", "your data wrangler", "your SQL person", "your automation specialist", "your systems nerd"];

/* ---------- render lists ---------- */
document.getElementById("services-grid").innerHTML = SERVICES.map(s => `
  <div class="service">
    <div class="num">${s.num}</div>
    <h3>${s.title}</h3>
    <p>${s.desc}</p>
  </div>`).join("");

document.getElementById("tools-grid").innerHTML = STACK.map(c => `
  <div>
    <h3>${c.label}</h3>
    <div class="chips">${c.tools.map(t => `<span class="chip">${t}</span>`).join("")}</div>
  </div>`).join("");

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- typing rotation ---------- */
(function () {
  const el = document.getElementById("typed");
  let pi = 0, ci = 0, erasing = false;
  (function tick() {
    const word = PHRASES[pi];
    let delay = 95;
    if (!erasing) {
      ci++;
      if (ci >= word.length) { erasing = true; delay = 1900; }
    } else {
      ci--; delay = 45;
      if (ci <= 0) { erasing = false; pi = (pi + 1) % PHRASES.length; delay = 420; }
    }
    el.textContent = PHRASES[pi].slice(0, Math.max(ci, 0));
    setTimeout(tick, delay);
  })();
})();

/* ---------- paper toss game ---------- */
(function () {
  const canvas = document.getElementById("toss-canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("toss-score");
  const W = canvas.width, H = canvas.height;

  const floorY = H - 22;
  const startPos = { x: 34, y: floorY - 10 };
  const can = { x: W - 82, y: floorY - 58, width: 52, height: 52 };
  const ballRadius = 8;
  const gravity = 0.42;

  let ball = { ...startPos };
  let vel = { x: 0, y: 0 };
  let mode = "idle";
  let aimPoint = null;
  let attempts = 0, makes = 0;
  let resultText = "";

  function getPos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
  }

  function drawCan() {
    ctx.fillStyle = "oklch(87% 0.07 352)";
    ctx.fillRect(can.x - 4, can.y - 8, can.width + 8, 8);
    ctx.beginPath();
    ctx.moveTo(can.x + 4, can.y);
    ctx.lineTo(can.x + can.width - 4, can.y);
    ctx.lineTo(can.x + can.width - 10, can.y + can.height);
    ctx.lineTo(can.x + 10, can.y + can.height);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "oklch(18% 0.01 250)";
    ctx.lineWidth = 2;
    [1, 2].forEach(i => {
      const lx = can.x + (can.width / 3) * i;
      ctx.beginPath();
      ctx.moveTo(lx, can.y + 6);
      ctx.lineTo(lx - 3, can.y + can.height - 6);
      ctx.stroke();
    });
  }

  function drawBall() {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "oklch(64% 0.15 352)";
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = "oklch(100% 0 0 / 0.2)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY + ballRadius);
    ctx.lineTo(W, floorY + ballRadius);
    ctx.stroke();
    drawCan();
    if (mode === "aiming" && aimPoint) {
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "oklch(87% 0.07 352)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ball.x, ball.y);
      ctx.lineTo(aimPoint.x, aimPoint.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    drawBall();
    if (mode === "result") {
      ctx.fillStyle = "oklch(87% 0.07 352)";
      ctx.font = "700 15px Manrope, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(resultText, W / 2, 22);
    }
  }

  function updateScore() {
    scoreEl.textContent = `${makes} / ${attempts}`;
  }

  function resetBall() {
    ball = { ...startPos };
    vel = { x: 0, y: 0 };
    mode = "idle";
    draw();
  }

  function step() {
    if (mode !== "flying") return;
    const prevY = ball.y;
    vel.y += gravity;
    ball.x += vel.x;
    ball.y += vel.y;

    const innerMargin = 11;
    const openingBand = 16;
    const withinOpeningX = ball.x - ballRadius > can.x + innerMargin && ball.x + ballRadius < can.x + can.width - innerMargin;
    const crossedOpening = prevY <= can.y + openingBand && ball.y > can.y && ball.y <= can.y + openingBand;
    const madeIt = withinOpeningX && crossedOpening && vel.y > 0;

    if (madeIt) {
      makes++; attempts++; updateScore();
      resultText = "nice! 🎉";
      mode = "result";
      draw();
      setTimeout(resetBall, 700);
      return;
    }
    if (ball.y - ballRadius > floorY || ball.x - ballRadius > W || ball.x + ballRadius < 0) {
      attempts++; updateScore();
      resultText = "try again";
      mode = "result";
      draw();
      setTimeout(resetBall, 600);
      return;
    }
    draw();
    requestAnimationFrame(step);
  }

  canvas.addEventListener("pointerdown", e => {
    if (mode !== "idle") return;
    e.preventDefault();
    mode = "aiming";
    canvas.setPointerCapture(e.pointerId);
    aimPoint = getPos(e);
    draw();
  });
  canvas.addEventListener("pointermove", e => {
    if (mode !== "aiming") return;
    e.preventDefault();
    aimPoint = getPos(e);
    draw();
  });
  canvas.addEventListener("pointerup", e => {
    if (mode !== "aiming") return;
    e.preventDefault();
    const end = getPos(e);
    const dx = end.x - ball.x, dy = end.y - ball.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 14) { mode = "idle"; draw(); return; }
    const power = Math.min(dist, 150) / 150;
    const speed = 6 + power * 9;
    vel.x = (dx / dist) * speed;
    vel.y = (dy / dist) * speed;
    mode = "flying";
    requestAnimationFrame(step);
  });

  updateScore();
  draw();
})();

/* ---------- toss dock toggle ---------- */
(function () {
  const dock = document.getElementById("toss-dock");
  const tab = document.getElementById("toss-tab");
  tab.addEventListener("click", () => {
    const collapsed = dock.classList.toggle("collapsed");
    tab.setAttribute("aria-expanded", String(!collapsed));
  });
})();

/* ---------- deter casual photo saving ---------- */
(function () {
  const photo = document.querySelector(".about-photo");
  if (!photo) return;
  photo.addEventListener("contextmenu", e => e.preventDefault());
  photo.addEventListener("dragstart", e => e.preventDefault());
})();