/* NextFlow Tech site script */
const CONFIG = {
  // WhatsApp number in international format, digits only (e.g. 923001234567)
  whatsapp: "923115941281",
  // How the number is shown on the page (e.g. "+92 300 123 4567")
  whatsappDisplay: "+92 311 5941281",
  // Business email
  email: "usmanzia90@gmail.com",
  // Free access key from https://web3forms.com. When set, the form sends straight to your inbox.
  // While empty, the form opens the visitor's own email app instead.
  formKey: "27a5d242-c015-4fbb-a637-1a31f943eb0b",
  // Google Analytics 4 measurement ID (e.g. G-XXXXXXXXXX). Leave empty for no analytics.
  ga4: "",
};

if (CONFIG.ga4) {
  const g = document.createElement("script");
  g.async = true;
  g.src = `https://www.googletagmanager.com/gtag/js?id=${CONFIG.ga4}`;
  document.head.appendChild(g);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", CONFIG.ga4);
}
const track = (name, params) => window.gtag?.("event", name, params);

{
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- Links ---------- */
  const waLink = (text) => CONFIG.whatsapp ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}` : "#contact";
  document.querySelectorAll(".js-wa").forEach((a) => {
    const href = waLink(a.dataset.msg || "Hi NextFlow Tech");
    a.href = href;
    if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
  });
  document.querySelectorAll(".js-mail").forEach((a) => {
    if (CONFIG.email) a.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Free SEO audit")}`;
  });
  if (!CONFIG.whatsapp) document.querySelectorAll(".js-wa-row").forEach((r) => r.setAttribute("hidden", ""));
  if (!CONFIG.email) document.querySelectorAll(".js-mail-row").forEach((r) => r.setAttribute("hidden", ""));
  document.querySelectorAll(".js-mail-text").forEach((el) => { el.textContent = CONFIG.email; });
  document.querySelectorAll(".js-wa-number").forEach((el) => { if (CONFIG.whatsapp) el.textContent = CONFIG.whatsappDisplay || `+${CONFIG.whatsapp}`; });
  const copyBtn = document.getElementById("copyEmail");
  copyBtn?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(CONFIG.email); copyBtn.textContent = "Copied"; }
    catch { copyBtn.textContent = "Press and hold to copy"; }
    setTimeout(() => { copyBtn.textContent = "Copy"; }, 2000);
  });
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Form: send by email or WhatsApp ---------- */
  const form = document.getElementById("demoForm");
  const formError = document.getElementById("formError");
  if (!CONFIG.email && CONFIG.whatsapp) document.querySelector('[data-via="email"]')?.setAttribute("hidden", "");
  if (!CONFIG.whatsapp) document.querySelector('[data-via="wa"]')?.setAttribute("hidden", "");
  const formOk = document.getElementById("formOk");
  const mainBtn = form?.querySelector('[data-via="email"]');
  if (mainBtn && CONFIG.formKey) mainBtn.textContent = "Get my free audit";
  document.querySelectorAll(".js-wa").forEach((a) => a.addEventListener("click", () => track("whatsapp_click", { page: location.pathname })));
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const via = e.submitter?.dataset.via || (CONFIG.email ? "email" : "wa");
    const d = new FormData(form);
    const name = String(d.get("name") || "").trim();
    const business = String(d.get("business") || "").trim();
    const email = String(d.get("email") || "").trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const needEmail = via === "email";
    formOk.hidden = true;
    form.elements.name.setAttribute("aria-invalid", name ? "false" : "true");
    form.elements.business.setAttribute("aria-invalid", business ? "false" : "true");
    form.elements.email.setAttribute("aria-invalid", !needEmail || emailOk ? "false" : "true");
    if (!name || !business || (needEmail && !emailOk)) {
      formError.textContent = needEmail && !emailOk && name && business
        ? "Check your email address, then press the button again."
        : "Add your name, email and website, then press the button again.";
      formError.hidden = false;
      (!name ? form.elements.name : needEmail && !emailOk ? form.elements.email : form.elements.business).focus();
      return;
    }
    formError.hidden = true;
    const msg = `Hi NextFlow Tech, I'm ${name}. Website/business: ${business}.${email ? ` Email: ${email}.` : ""} Customers in: ${d.get("market")}. I need: ${d.get("need")}. Please send my free SEO audit.`;
    if (via === "email" && CONFIG.formKey) {
      if (d.get("company_fax")) return; // filled in only by bots
      mainBtn.disabled = true;
      mainBtn.textContent = "Sending...";
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ access_key: CONFIG.formKey, subject: `Free SEO audit request: ${business}`, name, email, website: business, market: d.get("market"), need: d.get("need"), page: location.href }),
        });
        const out = await res.json();
        if (!res.ok || !out.success) throw new Error("send failed");
        form.reset();
        formOk.textContent = "Thanks, we have your request. Your audit will reach you by email within 48 hours.";
        formOk.hidden = false;
        formOk.focus();
        track("generate_lead", { method: "form" });
      } catch {
        formError.textContent = `That didn't send. Please try again${CONFIG.email ? `, or email ${CONFIG.email}` : ""}.`;
        formError.hidden = false;
      }
      mainBtn.disabled = false;
      mainBtn.textContent = "Get my free audit";
    } else if (via === "email" && CONFIG.email) {
      window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Free SEO audit request: " + business)}&body=${encodeURIComponent(msg)}`;
    } else if (via === "wa" && CONFIG.whatsapp) {
      window.open(waLink(msg), "_blank", "noopener");
    } else {
      formError.textContent = "Contact details aren't connected on this site yet. Please try again later.";
      formError.hidden = false;
    }
  });

  /* ---------- Headline word reveal ---------- */
  document.querySelectorAll(".split").forEach((h) => {
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute("aria-label", h.textContent.trim());
    h.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true" style="transition-delay:${0.12 + i * 0.07}s">${w}</span>`).join(" ");
  });
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("is-loaded")));

  /* ---------- Nav background on scroll ---------- */
  const nav = document.querySelector(".nav");
  const onNav = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
  window.addEventListener("scroll", onNav, { passive: true });
  onNav();

  /* ---------- Reveal on scroll ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("in"); revealObserver.unobserve(en.target); }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 0.08}s`;
    if (reduceMotion) el.classList.add("in"); else revealObserver.observe(el);
  });

  /* ---------- Spotlight on tiles + magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".tile").forEach((t) => {
      t.addEventListener("pointermove", (e) => {
        const r = t.getBoundingClientRect();
        t.style.setProperty("--mx", `${e.clientX - r.left}px`);
        t.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
    document.querySelectorAll(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.18;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        b.style.transform = `translate(${x}px, ${y}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ---------- Hero SEO dashboard ---------- */
  const dash = document.getElementById("dash");
  const trafficUp = document.getElementById("trafficUp");
  const kws = dash ? [...dash.querySelectorAll(".kw li")] : [];
  const toast = document.getElementById("toast");
  const TRAFFIC = 186; // example figure, labelled "Example client" on the card

  function countTo(el, from, to, ms, fmt) {
    return new Promise((done) => {
      const t0 = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / ms);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.round(from + (to - from) * eased));
        if (p < 1) requestAnimationFrame(tick); else done();
      };
      requestAnimationFrame(tick);
    });
  }
  function resetDash() {
    dash.classList.remove("is-on");
    void dash.offsetWidth;
    trafficUp.textContent = "+0%";
    kws.forEach((li) => { li.classList.remove("is-top"); li.querySelector("b").textContent = `#${li.dataset.from}`; });
    toast.classList.remove("is-on");
  }
  async function playDash() {
    resetDash();
    await wait(400);
    dash.classList.add("is-on");
    countTo(trafficUp, 0, TRAFFIC, 2200, (v) => `+${v}%`);
    for (const li of kws) {
      const b = li.querySelector("b");
      await countTo(b, +li.dataset.from, +li.dataset.to, 900, (v) => `#${v}`);
      li.classList.add("is-top");
      await wait(150);
    }
    await wait(500);
    toast.classList.add("is-on");
    await wait(5200);
  }
  function staticDash() {
    dash.classList.add("is-on");
    trafficUp.textContent = `+${TRAFFIC}%`;
    kws.forEach((li) => { li.classList.add("is-top"); li.querySelector("b").textContent = `#${li.dataset.to}`; });
    toast.classList.add("is-on");
  }
  if (dash) {
    if (reduceMotion) {
      staticDash();
      document.querySelector(".graph")?.pauseAnimations?.();
    } else {
      let heroVisible = false;
      let dashRunning = false;
      const dashLoop = async () => {
        if (dashRunning) return;
        dashRunning = true;
        while (heroVisible) await playDash();
        dashRunning = false;
      };
      const heroObserver = new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; if (heroVisible) dashLoop(); }, { threshold: 0.2 });
      heroObserver.observe(dash);
    }
  }

  /* ---------- Automation workflow run ---------- */
  const flow = document.getElementById("flow");
  const fnodes = flow ? [...flow.querySelectorAll(".fnode")] : [];
  const logEl = document.getElementById("flowLog");
  const fillEl = document.getElementById("flowFill");
  const tokenEl = document.getElementById("flowToken");
  const times = ["09:14:02", "09:14:03", "09:14:06", "09:14:08", "09:14:09", "09:14:11"];

  function logLine(i, ok) {
    const li = document.createElement("li");
    if (ok) li.className = "ok";
    const tm = document.createElement("time");
    tm.textContent = times[i];
    const tx = document.createElement("span");
    tx.textContent = fnodes[i].dataset.log;
    li.append(tm, tx);
    logEl.appendChild(li);
  }
  function setProgress(i) {
    const pct = fnodes.length > 1 ? (i / (fnodes.length - 1)) * 100 : 100;
    fillEl.style.width = `${pct}%`;
    tokenEl.style.left = `${pct}%`;
  }
  async function runFlow() {
    fnodes.forEach((n) => n.classList.remove("is-active", "is-done"));
    logEl.innerHTML = "";
    setProgress(0);
    await wait(600);
    for (let i = 0; i < fnodes.length; i++) {
      fnodes[i].classList.add("is-active");
      setProgress(i);
      logLine(i, i === fnodes.length - 1);
      await wait(1300);
      fnodes[i].classList.remove("is-active");
      fnodes[i].classList.add("is-done");
    }
    const done = document.createElement("li");
    done.className = "ok";
    done.innerHTML = `<time>09:14:11</time><span>Workflow finished in 9 seconds. Nobody touched it.</span>`;
    logEl.appendChild(done);
    await wait(5000);
  }
  if (flow) {
    if (reduceMotion) {
      fnodes.forEach((n, i) => { n.classList.add("is-done"); logLine(i, true); });
      setProgress(fnodes.length - 1);
    } else {
      let flowVisible = false;
      let flowRunning = false;
      const flowLoop = async () => {
        if (flowRunning) return;
        flowRunning = true;
        while (flowVisible) await runFlow();
        flowRunning = false;
      };
      const flowObserver = new IntersectionObserver(([en]) => { flowVisible = en.isIntersecting; if (flowVisible) flowLoop(); }, { threshold: 0.35 });
      flowObserver.observe(flow);
    }
  }

  /* ---------- Process line ---------- */
  const steps = document.getElementById("steps");
  const stepsFill = document.getElementById("stepsFill");
  const stepItems = steps ? [...steps.querySelectorAll(".step")] : [];
  function updateSteps() {
    if (!steps) return;
    const rect = steps.getBoundingClientRect();
    const anchor = window.innerHeight * 0.6;
    const progress = Math.min(1, Math.max(0, (anchor - rect.top) / rect.height));
    stepsFill.style.height = `${progress * 100}%`;
    stepItems.forEach((s) => s.classList.toggle("is-reached", s.getBoundingClientRect().top + 29 < anchor));
  }
  if (reduceMotion) {
    if (stepsFill) stepsFill.style.height = "100%";
    stepItems.forEach((s) => s.classList.add("is-reached"));
  } else {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (!ticking) { requestAnimationFrame(() => { updateSteps(); ticking = false; }); ticking = true; }
    }, { passive: true });
    updateSteps();
  }
}
