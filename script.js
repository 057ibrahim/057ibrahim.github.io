(() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  let lab = null, currentId = "home";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const menuButton = $("menuToggle"), nav = $("siteNav");
  const closeMenu = () => { nav.classList.remove("open"); menuButton.setAttribute("aria-expanded", "false"); menuButton.setAttribute("aria-label", "Open navigation"); menuButton.textContent = "☰"; };
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    menuButton.textContent = open ? "×" : "☰";
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
  $("year").textContent = new Date().getFullYear();

  // Current-section indicator
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { currentId = e.target.id; lab && lab.station(currentId); hud(currentId); }
      if (e.isIntersecting) links.forEach(a => a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + e.target.id)));
    }), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(s => io.observe(s));
  }

  // C <-> assembly mapping
  document.querySelectorAll(".re-src span").forEach(s => {
    const on = v => document.querySelectorAll('.re-lab span[data-l="' + s.dataset.l + '"]').forEach(x => x.classList.toggle("hl", v));
    ["mouseenter", "focus"].forEach(ev => s.addEventListener(ev, () => on(true)));
    ["mouseleave", "blur"].forEach(ev => s.addEventListener(ev, () => on(false)));
  });

  // WhatsApp click-to-chat (no backend; nothing is stored or transmitted by this site)
  const number = (window.SITE_CONFIG || {}).whatsappNumber;
  const waNav = $("waNav");
  if (number && waNav) { waNav.href = "https://wa.me/" + number; waNav.target = "_blank"; waNav.rel = "noopener noreferrer"; }
  const form = $("waForm"), err = $("waErr"), note = $("waNote");
  const fields = { name: $("waName"), phone: $("waPhone"), message: $("waMsg") };
  form.addEventListener("submit", ev => {
    ev.preventDefault();
    const r = WA.validate({ name: fields.name.value, phone: fields.phone.value, message: fields.message.value });
    Object.keys(fields).forEach(k => fields[k].setAttribute("aria-invalid", String(!!r.errors[k])));
    if (!r.ok) {
      err.textContent = Object.values(r.errors).join(" ");
      fields[Object.keys(r.errors)[0]].focus();
      return;
    }
    err.textContent = "";
    const url = WA.buildUrl(number, r.value);
    const a = document.createElement("a");
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    document.body.appendChild(a); a.click(); a.remove();
    note.innerHTML = 'WhatsApp should open with your message prepared. Press Send there to deliver it. If nothing opened, <a class="fallback-link" href="' + url + '" target="_blank" rel="noopener noreferrer">use this link</a>.';
  });

  // ---- Laboratory: module viewer ----
  const dlg = $("modDlg"), cards = [...document.querySelectorAll(".project-card")];
  let idx = 0;
  const hues = [.52, .74, .58, .62, .5, .68, .82, .9, .45, .56, .7, .6];
  const seed = s => { let x = 7; for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296; };
  function viz(i, c) {
    const r = seed(c.dataset.id), h = Math.round(hues[i % hues.length] * 360), g = c.querySelector(".project-icon").textContent, n = c.querySelector("h3").textContent;
    let p = "";
    for (let k = 0; k < 11; k++) {
      const y = 24 + k * 25, side = k % 2, x1 = side ? 400 - r() * 40 : r() * 40, x2 = side ? x1 - 50 - r() * 90 : x1 + 50 + r() * 90, x3 = x2 + (side ? -1 : 1) * (14 + r() * 30);
      p += `<path d="M${x1|0} ${y}H${x2|0}L${x3|0} ${y + 12}H${(x3 + (side ? -1 : 1) * (20 + r() * 40))|0}" stroke="hsl(${h},100%,62%)" stroke-opacity=".${3 + (r() * 4 | 0)}" fill="none"/><circle cx="${x1|0}" cy="${y}" r="2.5" fill="hsl(${h},100%,70%)"/>`;
    }
    const sides = 5 + (seed(n)() * 3 | 0), pts = a => Array.from({ length: sides }, (_, j) => { const t = j / sides * 6.283 + a; return (200 + Math.cos(t) * 92 | 0) + "," + (150 + Math.sin(t) * 92 | 0); }).join(" ");
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="vg${i}" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="hsl(${h},100%,55%)" stop-opacity=".32"/><stop offset="1" stop-color="#04050c" stop-opacity="0"/></radialGradient></defs><rect width="400" height="300" fill="url(#vg${i})"/>${p}<g class="hexspin"><polygon points="${pts(0)}" fill="none" stroke="hsl(${h},100%,65%)" stroke-width="1.5"/><polygon points="${pts(.4)}" fill="none" stroke="hsl(${(h + 60) % 360},100%,70%)" stroke-opacity=".55" transform="scale(.8) translate(50 37)"/></g><circle cx="200" cy="150" r="52" fill="rgba(4,5,12,.8)" stroke="hsl(${h},100%,65%)"/><text x="200" y="152" text-anchor="middle" dominant-baseline="central" font-size="40" fill="hsl(${h},100%,75%)">${g}</text><text x="200" y="282" text-anchor="middle" font-size="12" letter-spacing="3" fill="hsl(${h},100%,80%)" font-family="Consolas,monospace">MODULE ${String(i + 1).padStart(2, "0")} · ${n.toUpperCase().slice(0, 22)}</text></svg>`;
  }
  function fill(i) {
    idx = (i + cards.length) % cards.length;
    const c = cards[idx], q = s => c.querySelector(s);
    $("modCat").textContent = q(".category").textContent; $("modTitle").textContent = q("h3").textContent;
    $("modStatus").textContent = q(".status").textContent; $("modOv").textContent = q("p:not(.eyebrow)").textContent;
    $("modTech").innerHTML = q(".chips") ? q(".chips").innerHTML : "<span>Not listed yet</span>";
    $("modViz").innerHTML = viz(idx, c);
    dlg.querySelectorAll("[data-f]").forEach(s => { const v = c.dataset[s.dataset.f]; s.hidden = !v; if (v) s.querySelector("p").textContent = v; });
    lab && lab.focus(hues[idx % hues.length]);
  }
  cards.forEach((c, i) => { c.style.setProperty("--h", Math.round(hues[i % hues.length] * 360)); c.dataset.n = String(i + 1).padStart(2, "0"); });
  const openMod = i => { fill(i); if (!dlg.open) dlg.showModal(); };
  cards.forEach((c, i) => { c.addEventListener("click", e => { if (!e.target.closest("a")) openMod(i); }); });
  document.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => openMod(cards.findIndex(c => c.dataset.id === b.dataset.open))));
  $("modPrev").addEventListener("click", () => fill(idx - 1)); $("modNext").addEventListener("click", () => fill(idx + 1));
  dlg.querySelector(".mod-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => lab && lab.focus(null));

  // ---- Security workstation ----
  const tabs = [...document.querySelectorAll(".ws-tabs [role=tab]")];
  const selTab = t => tabs.forEach(b => { const on = b === t; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; $(b.getAttribute("aria-controls")).hidden = !on; });
  tabs.forEach((b, i) => { b.addEventListener("click", () => selTab(b)); b.addEventListener("keydown", e => { const j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -1; if (j >= 0) { const n = tabs[(j + tabs.length) % tabs.length]; n.focus(); selTab(n); } }); });
  const cgText = { main: "main: the entry point; it orchestrates the other functions.", read_input: "read_input: brings external data into the program, a typical starting point when tracing untrusted input.", validate: "validate: checks data before use and calls check_range.", add: "add: the arithmetic function from the first tab.", check_range: "check_range: a helper that verifies a numeric range." };
  document.querySelectorAll(".cg g[data-n]").forEach(g => { const f = () => { document.querySelectorAll(".cg g[data-n]").forEach(x => x.classList.toggle("on", x === g)); $("cgNote").textContent = cgText[g.dataset.n] + " (illustrative example)"; }; ["click", "focus", "mouseenter"].forEach(ev => g.addEventListener(ev, f)); });
  const pipeText = ["Human-readable source code describes what the program should do.", "A compiler translates the source into machine instructions for a specific CPU, usually discarding names and comments.", "The result is a binary: bytes the processor executes directly.", "A disassembler turns those bytes back into readable assembly instructions.", "An analyst reads the assembly, names functions, follows calls and data flow, and reconstructs what the program does."];
  document.querySelectorAll(".pipe button").forEach(b => b.addEventListener("click", () => { document.querySelectorAll(".pipe button").forEach(x => x.classList.toggle("on", x === b)); $("pipeText").textContent = pipeText[b.dataset.s]; }));

  // ---- Lab controls (HUD) + hero panel tilt ----
  function hud(id) { document.querySelectorAll(".lab-hud button").forEach(b => b.classList.toggle("on", b.dataset.go === id)); }
  document.querySelectorAll(".lab-hud button").forEach(b => b.addEventListener("click", () => { const s = $(b.dataset.go); lab && lab.station(b.dataset.go); s.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }));
  const stack = document.querySelector(".holo-stack");
  if (stack && !reduce && matchMedia("(hover:hover)").matches) addEventListener("pointermove", e => { stack.style.setProperty("--ry", ((e.clientX / innerWidth - .5) * -10).toFixed(2) + "deg"); stack.style.setProperty("--rx", ((e.clientY / innerHeight - .5) * 8).toFixed(2) + "deg"); }, { passive: true });

  // ---- 3D boot: WebGL via lazy-loaded Three.js bundle, canvas-2D fallback ----
  function boot3D() {
    const c = navigator.connection || {}, slow = c.saveData || /(^|-)2g$/.test(c.effectiveType || "");
    let ok = false;
    try { const t = document.createElement("canvas"), g = t.getContext("webgl2") || t.getContext("webgl"); ok = !!g; g && g.getExtension("WEBGL_lose_context") && g.getExtension("WEBGL_lose_context").loseContext(); } catch (e) {}
    if (!ok || slow) { start2D(); return; }
    const lite = innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4;
    const go = () => {
      const s = document.createElement("script"); s.src = "lab3d.js"; s.async = true;
      s.onload = () => {
        try { lab = LabScene.init($("lab3d"), { lite, still: reduce, onFail: () => { lab = null; root.classList.remove("gl"); start2D(); } }); } catch (e) { lab = null; }
        if (lab) { root.classList.add("gl"); lab.station(currentId); } else start2D();
      };
      s.onerror = () => start2D(); document.head.appendChild(s);
    };
    window.requestIdleCallback ? requestIdleCallback(go, { timeout: 800 }) : setTimeout(go, 50);
  }

  function start2D() {
  if (start2D.on) return; start2D.on = 1;
  const cv = $("scene"), ctx = cv.getContext && cv.getContext("2d");
  if (!ctx) { root.classList.add("no-scene"); return; }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const low = innerWidth < 768 || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.connection && navigator.connection.saveData);
  const phi = (1 + Math.sqrt(5)) / 2, V = [];
  [-1, 1].forEach(a => [-phi, phi].forEach(b => { V.push([0, a, b], [a, b, 0], [b, 0, a]); }));
  const E = [];
  V.forEach((p, i) => V.forEach((q, j) => { if (j > i && Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 2.01) E.push([i, j]); }));
  const OCT = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const stars = Array.from({ length: low ? 45 : 120 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
  let W, H, dpr, mx = 0, my = 0, t = still ? 2 : 0;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, low ? 1 : 1.5); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  const rot = (p, ay, ax) => { const c = Math.cos(ay), s = Math.sin(ay); let x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c; const c2 = Math.cos(ax), s2 = Math.sin(ax); return [x, p[1] * c2 - z * s2, p[1] * s2 + z * c2]; };
  function frame() {
    const sy = scrollY, fade = Math.max(0, 1 - sy / (H * 0.9)), prog = sy / Math.max(1, document.body.scrollHeight - H);
    const hue = 190 + prog * 110, col = a => "hsla(" + hue + ",100%,65%," + a + ")", col2 = a => "hsla(" + (hue + 70) + ",100%,68%," + a + ")";
    ctx.clearRect(0, 0, W, H);
    stars.forEach(s => {
      if (!still) { s.z -= 0.0008; if (s.z <= 0.02) s.z = 1; }
      const k = 1 / (s.z * 2 + 0.3), x = W / 2 + (s.x * W * 0.6 + mx * 30 * k) * k * 0.9, y = ((s.y * H * 0.6 - sy * 0.08 * k) % H + H) % H;
      ctx.fillStyle = col(Math.min(0.9, 0.12 + k * 0.18)); ctx.fillRect(x, y, k * 1.1, k * 1.1);
    });
    const hy = H * 0.66; // perspective grid floor
    ctx.lineWidth = 1; ctx.strokeStyle = col(0.05 + 0.18 * fade);
    ctx.beginPath();
    for (let i = -12; i <= 12; i++) { ctx.moveTo(W / 2 + i * 22 + mx * 10, hy); ctx.lineTo(W / 2 + i * W * 0.14, H); }
    const off = (t * 0.25) % 1;
    for (let j = 0; j < 9; j++) { const d = Math.pow((j + off) / 9, 2.2), y = hy + (H - hy) * d; ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
    if (fade <= 0.01) return;
    const R = Math.min(W, H) * (W < 760 ? 0.2 : 0.23), cx = W < 760 ? W / 2 : W * 0.74, cy = H * (W < 760 ? 0.82 : 0.44) - sy * 0.25, cam = 4.2;
    const ay = t * 0.4 + mx * 0.6, ax = 0.35 + my * 0.4 + Math.sin(t * 0.3) * 0.1;
    const proj = p => { const q = rot(p, ay, ax), k = cam / (cam + q[2] * 0.5); return [cx + q[0] * R * 0.5 * k, cy + q[1] * R * 0.5 * k, k]; };
    const P = V.map(proj);
    ctx.globalAlpha = fade;
    ctx.lineWidth = 1.2; ctx.strokeStyle = col(0.6); ctx.beginPath();
    E.forEach(e => { ctx.moveTo(P[e[0]][0], P[e[0]][1]); ctx.lineTo(P[e[1]][0], P[e[1]][1]); }); ctx.stroke();
    const inner = OCT.map(p => proj([p[0] * 0.9, p[1] * 0.9, p[2] * 0.9].map((v, i) => rot([p[0], p[1], p[2]], -t * 0.9, 0.5)[i] * 0.9)));
    ctx.strokeStyle = col2(0.7); ctx.beginPath();
    inner.forEach((a, i) => inner.forEach((b, j) => { if (j > i && (OCT[i][0] + OCT[j][0] !== 0 || OCT[i][1] + OCT[j][1] !== 0 || OCT[i][2] + OCT[j][2] !== 0)) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } })); ctx.stroke();
    P.forEach(p => { ctx.fillStyle = col(0.9); ctx.beginPath(); ctx.arc(p[0], p[1], 2.2 * p[2], 0, 6.283); ctx.fill(); });
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.45); g.addColorStop(0, col2(0.35)); g.addColorStop(1, col2(0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 0.45, 0, 6.283); ctx.fill();
    const n = low ? 6 : 10; // orbiting nodes linked by data streams
    for (let i = 0; i < n; i++) {
      const a = t * 0.25 + i * 6.283 / n, o = proj([Math.cos(a) * 2.6, Math.sin(a * 1.3) * 0.9, Math.sin(a) * 2.6]), v = P[(i * 5) % P.length];
      ctx.strokeStyle = col2(0.25); ctx.beginPath(); ctx.moveTo(v[0], v[1]); ctx.lineTo(o[0], o[1]); ctx.stroke();
      const f = (t * 0.6 + i * 0.37) % 1; ctx.fillStyle = col2(0.9); ctx.fillRect(v[0] + (o[0] - v[0]) * f - 1, v[1] + (o[1] - v[1]) * f - 1, 2.4, 2.4);
      ctx.fillStyle = i % 4 === 0 ? "rgba(255,61,154,.9)" : col2(0.85); ctx.beginPath(); ctx.arc(o[0], o[1], 3 * o[2], 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  let last = 0;
  const loop = ts => { t += Math.min(0.05, (ts - last) / 1000 || 0); last = ts; frame(); requestAnimationFrame(loop); };
  size(); addEventListener("resize", () => { size(); if (still) frame(); });
  if (still) { frame(); addEventListener("scroll", () => requestAnimationFrame(frame), { passive: true }); }
  else {
    addEventListener("pointermove", e => { mx = e.clientX / W - 0.5; my = e.clientY / H - 0.5; }, { passive: true });
    requestAnimationFrame(loop);
  }
  }
  boot3D();
})();
