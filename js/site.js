/* Millwork Fit-Out — site script
   Contact details live here once; every page reads them. */
const SITE = {
  name: "Millwork Fit-Out",
  whatsapp: "27848719053",          // international format, no + or spaces
  phoneDisplay: "+27 84 871 9053",
  email: "info@millworks.co.za"
};

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // footer year
  $$("[data-year]").forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------------- Our Work gallery + lightbox ---------------- */
  const grid = $("#grid");
  const P = window.PROJECTS || [];
  let list = P, idx = 0;

  const lb = $("#lb");
  function openLb(i) {
    if (!lb || !list.length) return;
    idx = (i + list.length) % list.length;
    const p = list[idx];
    $("#lbimg").src = `img/${p.f}.jpg`;
    $("#lbimg").alt = p.t;
    $("#lbcap").textContent = `${p.t} (${idx + 1} of ${list.length})`;
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    $("#lbx").focus();
  }
  function closeLb() {
    if (!lb) return;
    lb.hidden = true;
    document.body.style.overflow = "";
    const back = grid && grid.querySelector(`button[data-i="${idx}"]`);
    if (back) back.focus();
  }
  if (lb) {
    $("#lbx").onclick = closeLb;
    $("#lbp").onclick = () => openLb(idx - 1);
    $("#lbn").onclick = () => openLb(idx + 1);
    lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", e => {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") openLb(idx - 1);
      if (e.key === "ArrowRight") openLb(idx + 1);
    });
  }

  if (grid && P.length) {
    const CATS = window.CATEGORIES || [["all", "All"]];
    const valid = CATS.map(c => c[0]);
    let filter = valid.includes(location.hash.slice(1)) ? location.hash.slice(1) : "all";
    const chips = $("#chips");

    function renderChips() {
      chips.innerHTML = CATS.map(([k, l]) => {
        const n = k === "all" ? P.length : P.filter(p => p.c === k).length;
        return `<button type="button" data-c="${k}" aria-pressed="${k === filter}">${l}<span class="n">${n}</span></button>`;
      }).join("");
    }
    function renderGrid() {
      list = filter === "all" ? P : P.filter(p => p.c === filter);
      grid.innerHTML = list.map((p, i) =>
        `<figure class="card"><button type="button" data-i="${i}" aria-label="View ${p.t} full size"><img src="img/${p.f}.jpg" alt="${p.t}" loading="lazy"></button><figcaption><b>${p.t}</b><small>${p.d}</small></figcaption></figure>`
      ).join("");
    }
    chips.addEventListener("click", e => {
      const b = e.target.closest("button[data-c]");
      if (!b) return;
      filter = b.dataset.c;
      history.replaceState(null, "", filter === "all" ? location.pathname : `#${filter}`);
      renderChips(); renderGrid();
    });
    grid.addEventListener("click", e => {
      const b = e.target.closest("button[data-i]");
      if (b) openLb(+b.dataset.i);
    });
    renderChips(); renderGrid();
  }

  /* ---------------- Quote form ---------------- */
  const form = $("#qform");
  if (!form) return;

  // preselect project type from ?type=kitchen etc.
  const want = new URLSearchParams(location.search).get("type");
  if (want) {
    const opt = $(`#q-type option[data-key="${want}"]`);
    if (opt) opt.selected = true;
  }

  const status = $("#qstatus");
  const val = id => $("#" + id).value.trim();

  function setErr(id, msg) {
    const input = $("#" + id), err = $("#" + id + "-err");
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    if (err) err.textContent = msg || "";
  }
  function validate() {
    let first = null;
    const name = val("q-name"), phone = val("q-phone").replace(/[^\d+]/g, ""), email = val("q-email");
    setErr("q-name", name ? "" : "Add your name so we know who to reply to.");
    if (!name) first = first || "q-name";
    const phoneOk = phone.replace(/\D/g, "").length >= 9;
    setErr("q-phone", phoneOk ? "" : "Add a phone number we can call or WhatsApp, e.g. 082 000 0000.");
    if (!phoneOk) first = first || "q-phone";
    const emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    setErr("q-email", emailOk ? "" : "Check the email address, or leave it blank.");
    if (!emailOk) first = first || "q-email";
    if (first) $("#" + first).focus();
    return !first;
  }
  function details() {
    return [
      ["Name", val("q-name")],
      ["Phone", val("q-phone")],
      ["Email", val("q-email")],
      ["Suburb", val("q-area")],
      ["Project", val("q-type")],
      ["Rough size", val("q-size") ? `${val("q-size")} m` : ""],
      ["Look", val("q-look")],
      ["Timing", val("q-when")],
      ["Details", val("q-msg")]
    ].filter(([, v]) => v);
  }
  function messageText() {
    const d = details();
    const body = d.filter(([k]) => k !== "Details").map(([k, v]) => `${k}: ${v}`).join("\n");
    const msg = val("q-msg");
    return `Hi ${SITE.name}, I'd like a quote.\n\n${body}${msg ? `\n\n${msg}` : ""}`;
  }
  function show(kind, html) {
    status.className = "status full " + kind;
    status.innerHTML = html;
    status.hidden = false;
    status.focus();
  }
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Send on WhatsApp
  $("#qwa").addEventListener("click", () => {
    if (!validate()) return;
    const url = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(messageText())}`;
    window.open(url, "_blank", "noopener");
    show("ok", `<p><strong>WhatsApp is opening with your message.</strong> Press send in WhatsApp to reach us, and attach photos of the space if you have them.</p><p>If WhatsApp did not open, <a href="${url}" target="_blank" rel="noopener">tap here</a> or message ${SITE.phoneDisplay}.</p>`);
  });

  // Send by email (FormSubmit, no server needed)
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if ($("#q-hp").value) return;             // spam trap filled in
    if (!validate()) return;
    const btn = $("#qsend"), label = btn.textContent;
    btn.disabled = true; btn.textContent = "Sending…";
    const payload = Object.fromEntries(details());
    payload._subject = `Quote request: ${val("q-type")} (${val("q-name")})`;
    payload._template = "table";
    payload._captcha = "false";
    if (val("q-email")) payload._replyto = val("q-email");
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${SITE.email}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) !== "true") throw new Error(j.message || "send failed");
      form.reset();
      show("ok", `<p><strong>Request sent.</strong> We'll be in touch to talk through your project and book a site measure.</p><p>Got photos of the space? WhatsApp them to ${SITE.phoneDisplay}.</p>`);
    } catch (err) {
      const text = messageText();
      const mail = `mailto:${SITE.email}?subject=${encodeURIComponent("Quote request")}&body=${encodeURIComponent(text)}`;
      show("bad", `<p><strong>Your request didn't send from the website.</strong> Your details are still in the form. Send them another way:</p><p><a href="${mail}">Open it in your email app</a>, use <strong>Send on WhatsApp</strong>, or copy the message below to ${SITE.email}.</p><pre>${esc(text)}</pre>`);
    } finally {
      btn.disabled = false; btn.textContent = label;
    }
  });
})();
