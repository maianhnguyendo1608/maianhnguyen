/* Mai Anh Nguyen — portfolio interactions. No libraries needed. */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const EMAIL = "maianhnguyendo1608@gmail.com";

  /* Images that don't exist yet (e.g. img/me.jpg) quietly hide,
     so the colourful fallback behind them shows instead. */
  $$("img[data-optional]").forEach(img => {
    const hide = () => img.remove();
    if (img.complete && img.naturalWidth === 0) hide();
    else img.addEventListener("error", hide);
  });

  /* Optional videos (e.g. img/me-4.mp4): hide if the file isn't there yet */
  $$("video[data-optional-video]").forEach(v => {
    const src = v.querySelector("source");
    (src || v).addEventListener("error", () => v.remove());
  });

  /* Fade sections in as you scroll */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 }) : null;
  $$(".reveal").forEach(el => io ? io.observe(el) : el.classList.add("in"));

  /* Draggable stickers in the hero */
  $$(".sticker, .photo, .nametag").forEach(st => {
    let sx, sy, ox = 0, oy = 0, rot = getComputedStyle(st).transform;
    st.addEventListener("pointerdown", e => {
      st.setPointerCapture(e.pointerId); sx = e.clientX - ox; sy = e.clientY - oy;
      const move = ev => { ox = ev.clientX - sx; oy = ev.clientY - sy; st.style.translate = `${ox}px ${oy}px`; };
      const up = () => { st.removeEventListener("pointermove", move); st.removeEventListener("pointerup", up); };
      st.addEventListener("pointermove", move); st.addEventListener("pointerup", up);
    });
  });

  /* "What I do": hover (or tap) a skill to see where it shows up */
  const pills = $$(".pill[data-skill]");
  if (pills.length) {
    const idle = $(".skill-info .idle"), panels = $$(".skill-panel");
    const show = k => {
      pills.forEach(p => p.setAttribute("aria-pressed", p.dataset.skill === k));
      panels.forEach(p => p.hidden = p.dataset.skill !== k);
      idle.hidden = k != null;
    };
    pills.forEach(p => {
      p.addEventListener("mouseenter", () => show(p.dataset.skill));
      p.addEventListener("focus", () => show(p.dataset.skill));
      p.addEventListener("click", () => show(p.dataset.skill));
    });
    show("0");
  }

  /* Project filters */
  $$(".filters button").forEach(b => b.addEventListener("click", () => {
    $$(".filters button").forEach(x => x.setAttribute("aria-pressed", x === b));
    const f = b.dataset.f;
    $$(".cards .card").forEach(c => c.hidden = !(f === "all" || c.dataset.type === f));
  }));

  /* Tabs */
  $$(".tabs").forEach(w => {
    const tabs = $$(".tab", w), panels = $$(".panel", w);
    const show = k => {
      tabs.forEach((t, j) => t.setAttribute("aria-selected", j === k));
      panels.forEach((p, j) => p.hidden = j !== k);
    };
    tabs.forEach((t, k) => t.addEventListener("click", () => show(k)));
    show(0);
  });

  /* Steppers */
  $$(".stepper").forEach(w => {
    const btns = $$(".dotbtn", w), panes = $$(".step-panel", w);
    let cur = 0;
    const show = k => {
      cur = Math.max(0, Math.min(panes.length - 1, k));
      btns.forEach((b, j) => b.setAttribute("aria-selected", j === cur));
      panes.forEach((p, j) => p.hidden = j !== cur);
      $$(".step-nav", w).forEach(n => {
        n.querySelector("[data-d='-1']").disabled = cur === 0;
        n.querySelector("[data-d='1']").disabled = cur === panes.length - 1;
        n.querySelector("span").textContent = `${cur + 1} / ${panes.length}`;
      });
    };
    btns.forEach((b, k) => b.addEventListener("click", () => show(k)));
    $$("[data-d]", w).forEach(b => b.addEventListener("click", () => show(cur + +b.dataset.d)));
    show(0);
  });

  /* Lightbox for case-study images */
  const lb = document.createElement("div");
  lb.className = "lb"; lb.hidden = true; lb.innerHTML = "<img alt=''>";
  document.body.appendChild(lb);
  lb.addEventListener("click", () => lb.hidden = true);
  document.addEventListener("keydown", e => { if (e.key === "Escape") lb.hidden = true; });
  $$("main figure:not(.photo) img").forEach(img => img.addEventListener("click", () => {
    lb.firstChild.src = img.src; lb.firstChild.alt = img.alt; lb.hidden = false;
  }));

  /* Section chips follow you while you scroll */
  const toc = $(".toc");
  if (toc && io) {
    const links = $$("a", toc);
    const spy = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => {
        const on = a.getAttribute("href") === "#" + e.target.id;
        a.classList.toggle("on", on);
        if (on) a.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      });
    }), { rootMargin: "-40% 0px -55% 0px" });
    $$(".block[id]").forEach(s => spy.observe(s));
  }

  /* Fun-fact flip cards */
  $$(".fun-card").forEach(b => b.addEventListener("click", () => {
    const d = document.getElementById("fun-" + b.dataset.fun); if (!d) return;
    d.showModal(); d.querySelectorAll("video").forEach(v => { v.currentTime = 0; v.play().catch(() => {}); });
  }));
  $$(".fun-dlg").forEach(d => {
    const close = () => { d.querySelectorAll("video").forEach(v => v.pause()); d.close(); };
    d.querySelector(".x").addEventListener("click", close);
    d.addEventListener("click", e => { if (e.target === d) close(); });
  });

  /* Copy email + a little confetti */
  const toast = document.createElement("div");
  toast.className = "toast"; document.body.appendChild(toast);
  const say = t => { toast.textContent = t; toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 1800); };
  const colors = ["#ff6f59", "#ffc93c", "#38d6a5", "#b79cff", "#6cc4ff", "#ff9ecb"];
  const confetti = (x, y) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let i = 0; i < 26; i++) {
      const c = document.createElement("i");
      c.className = "confetti"; c.style.background = colors[i % colors.length];
      c.style.left = x + "px"; c.style.top = y + "px";
      document.body.appendChild(c);
      const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 140;
      c.animate([
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + 120}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
      ], { duration: 1000 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => c.remove();
    }
  };
  $$("[data-copy-email]").forEach(b => b.addEventListener("click", e => {
    const r = b.getBoundingClientRect();
    const ok = () => { say("Email copied ✿"); confetti(r.left + r.width / 2, r.top + r.height / 2); };
    try { navigator.clipboard.writeText(EMAIL).then(ok, () => say(EMAIL)); } catch (_) { say(EMAIL); }
  }));

  /* Year in footer */
  $$("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
})();
