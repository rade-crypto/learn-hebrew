{
  const LOG = window.LOG || [];
  const root = document.documentElement;
  const START = "2025-06-24"; // first logged day of study
  const $ = (s) => document.querySelector(s);

  const T = {
    sr: {
      months: ["januar", "februar", "mart", "april", "maj", "jun", "jul", "avgust", "septembar", "oktobar", "novembar", "decembar"],
      gen: ["januara", "februara", "marta", "aprila", "maja", "juna", "jula", "avgusta", "septembra", "oktobra", "novembra", "decembra"],
      wd: ["NED", "PON", "UTO", "SRE", "ČET", "PET", "SUB"],
      wdFull: ["nedelja", "ponedeljak", "utorak", "sreda", "četvrtak", "petak", "subota"],
      cols: { d: "Datum", a: "Aktivnost", b: "Biblijski hebrejski", n: "Beleške" },
      title: "Kako sam naučio hebrejski za 9 meseci",
      desc: "Dnevnik učenja hebrejskog od nule do tečnog nivoa za 9 meseci: šta sam radio svakog dana, na šta sam se fokusirao svaki mesec i resursi koje sam koristio.",
      longest: "Najduži dan",
      approx: "oko",
      noTime: "vreme nije zapisano",
      open: "Otvori u dnevniku",
      log: "Dnevnik",
      bib: "Biblijski hebrejski",
      note: "Beleška",
      cal: "Kalendar učenja: 13 meseci, od juna 2025. do juna 2026.",
      nf: "sr-Latn",
    },
    en: {
      months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
      gen: null,
      wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      wdFull: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      cols: { d: "Date", a: "Activity", b: "Biblical Hebrew", n: "Notes" },
      title: "How I learned Hebrew in 9 months",
      desc: "A log of learning Hebrew from zero to fluency in 9 months: what I did every day, what I focused on each month, and the resources I used.",
      longest: "Longest day",
      approx: "about",
      noTime: "time not logged",
      open: "Open in the log",
      log: "Log",
      bib: "Biblical Hebrew",
      note: "Note",
      cal: "Study calendar: 13 months, June 2025 to June 2026.",
      nf: "en",
    },
  };

  let lang = root.getAttribute("data-lang") === "en" ? "en" : "sr";
  let cur = LOG.length ? LOG[0].m : null; // month shown in the log
  let picked = null; // day shown in the readout
  const L = () => T[lang];
  const I = () => (lang === "en" ? 1 : 0);

  // ---------- helpers ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const linkify = (s) => esc(s).replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}">${u.replace(/^https?:\/\/(www\.)?/, "")}</a>`);
  const parts = (iso) => iso.split("-").map(Number);
  const weekday = (iso) => { const [y, m, d] = parts(iso); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
  const daysIn = (ym) => { const [y, m] = parts(ym); return new Date(Date.UTC(y, m, 0)).getUTCDate(); };
  const monthName = (ym) => { const [y, m] = parts(ym); return `${L().months[m - 1]} ${y}`; };
  const fmtDate = (iso) => {
    const [y, m, d] = parts(iso);
    return lang === "en" ? `${d} ${L().months[m - 1]} ${y}` : `${d}. ${L().gen[m - 1]} ${y}.`;
  };
  const fmtH = (h) => {
    const t = Math.round(h * 60), hh = Math.floor(t / 60), mm = t % 60;
    return mm ? `${hh}h ${mm}m` : `${hh}h`;
  };
  const monthTotal = (mo) => {
    const m = mo.total && /(\d+)h(?:(\d+)m)?/.exec(mo.total[0]);
    return m ? +m[1] + (m[2] ? +m[2] / 60 : 0) : null;
  };
  const level = (h) => (h <= 1 ? 1 : h <= 3 ? 2 : h <= 5 ? 3 : h <= 7 ? 4 : h <= 9 ? 5 : 6);
  const pick = (pair) => (pair ? pair[I()] : "");

  const byDay = new Map();
  for (const mo of LOG) for (const r of mo.rows) if (r.d >= START) byDay.set(r.d, r);
  const studied = [...byDay.values()].filter((r) => r.a || r.b);
  const peakDay = studied.reduce((a, r) => ((r.h || 0) > (a.h || 0) ? r : a), studied[0]);
  const totals = LOG.map(monthTotal);
  const peakMonth = Math.max(...totals.filter((t) => t != null));

  // ---------- key figures ----------
  function renderStats() {
    let best = 0, run = 0, prev = null;
    for (const r of studied) {
      const t = Date.UTC(...parts(r.d).map((v, i) => (i === 1 ? v - 1 : v)));
      run = prev !== null && t - prev === 864e5 ? run + 1 : 1;
      best = Math.max(best, run);
      prev = t;
    }
    const first9 = LOG.filter((mo) => mo.m <= "2026-03").reduce((s, mo) => s + (monthTotal(mo) || 0), 0);
    $("#st-streak").textContent = best;
    $("#st-hours").textContent = `${new Intl.NumberFormat(L().nf).format(Math.floor(first9))} h`;
    $("#st-peak").textContent = fmtH(peakMonth);
  }

  // ---------- heatmap ----------
  function renderHeat() {
    const show = [1, 5, 10, 15, 20, 25, 31];
    let h = `<span></span>`;
    for (let d = 1; d <= 31; d++) h += `<span class="hm-n${show.includes(d) && d % 10 && d !== 1 && d !== 31 ? " o" : ""}">${show.includes(d) ? d : ""}</span>`;
    h += `<span></span>`;
    LOG.forEach((mo, i) => {
      h += `<button type="button" class="hm-m" data-m="${mo.m}">${esc(monthName(mo.m))}</button>`;
      const n = daysIn(mo.m);
      for (let d = 1; d <= 31; d++) {
        if (d > n) { h += `<span class="c x"></span>`; continue; }
        const iso = `${mo.m}-${String(d).padStart(2, "0")}`;
        const r = byDay.get(iso);
        let cls = "c", tip = fmtDate(iso);
        if (r && (r.a || r.b)) {
          cls += r.h == null ? " n" : ` l${level(r.h)}`;
          tip += r.h == null ? ` · ${L().noTime}` : ` · ${L().approx} ${fmtH(r.h)}`;
        }
        if (iso === picked) cls += " on";
        h += `<span class="${cls}" data-d="${iso}" title="${esc(tip)}"></span>`;
      }
      const t = totals[i];
      h += `<span class="hm-t${t === peakMonth ? " top1" : ""}">${t == null ? "" : fmtH(t)}</span>`;
    });
    const hm = $("#hm");
    hm.innerHTML = h;
    hm.setAttribute("aria-label", L().cal);
  }

  function renderReadout() {
    const r = byDay.get(picked) || peakDay;
    if (!r) return;
    const isPeak = !picked;
    const wd = L().wdFull[weekday(r.d)];
    let h = `<div class="ro-top">`;
    if (isPeak) h += `<span class="tag">${esc(L().longest)}:</span>`;
    h += `<b>${esc(fmtDate(r.d))}</b><span class="tag">${esc(wd)}</span>`;
    h += r.h == null ? `<span class="tag">${esc(L().noTime)}</span>` : `<span class="h">≈ ${esc(fmtH(r.h))}</span>`;
    h += `<a class="ro-open" href="#log" data-open="${r.d}">${esc(L().open)} →</a></div>`;
    if (r.a) h += `<p>${linkify(pick(r.a))}</p>`;
    if (r.b) h += `<p><span class="tag">${esc(L().bib)}:</span> ${linkify(pick(r.b))}</p>`;
    if (r.n) h += `<p><span class="tag">${esc(L().note)}:</span> ${linkify(pick(r.n))}</p>`;
    $("#readout").innerHTML = h;
  }

  function pickDay(iso) {
    if (!byDay.has(iso) || iso === picked) return;
    picked = iso;
    document.querySelectorAll("#hm .c.on").forEach((c) => c.classList.remove("on"));
    const c = document.querySelector(`#hm .c[data-d="${iso}"]`);
    if (c) c.classList.add("on");
    renderReadout();
  }

  // ---------- log table ----------
  function renderTabs() {
    $("#tabs").innerHTML = LOG.map((mo) => {
      const [y, m] = parts(mo.m), on = mo.m === cur;
      return `<button type="button" role="tab" id="tab-${mo.m}" data-m="${mo.m}" aria-controls="panel" aria-selected="${on}" tabindex="${on ? 0 : -1}">${esc(L().months[m - 1])}<small>${y}</small></button>`;
    }).join("");
  }

  function renderTable(hl) {
    const mo = LOG.find((x) => x.m === cur);
    if (!mo) return;
    const c = L().cols;
    const hasB = mo.rows.some((r) => r.b), hasN = mo.rows.some((r) => r.n);
    const span = 2 + hasB + hasN;
    let h = `<table class="stack"><thead><tr><th scope="col">${c.d}</th><th scope="col">${c.a}</th>${hasB ? `<th scope="col">${c.b}</th>` : ""}${hasN ? `<th scope="col">${c.n}</th>` : ""}</tr></thead><tbody>`;
    for (const r of mo.rows) {
      const w = weekday(r.d), d = parts(r.d)[2];
      h += `<tr id="r-${r.d}"${r.d === hl ? ' class="hl"' : ""}>`;
      h += `<td class="dt" data-l="${c.d}"><b>${d}</b><span${w === 6 ? ' class="sat"' : ""}>${L().wd[w]}</span></td>`;
      h += `<td class="act" data-l="${c.a}">${linkify(pick(r.a))}</td>`;
      if (hasB) h += `<td class="bib" data-l="${c.b}">${linkify(pick(r.b))}</td>`;
      if (hasN) h += `<td class="nt" data-l="${c.n}">${linkify(pick(r.n))}</td>`;
      h += `</tr>`;
    }
    h += `</tbody>`;
    if (mo.total) h += `<tfoot><tr><td colspan="${span}">${esc(pick(mo.total))}</td></tr></tfoot>`;
    h += `</table>`;
    const p = $("#panel");
    p.innerHTML = h;
    p.setAttribute("aria-labelledby", `tab-${cur}`);
    const i = LOG.findIndex((x) => x.m === cur);
    $("#prev").disabled = i <= 0;
    $("#next").disabled = i >= LOG.length - 1;
  }

  function openMonth(m, opts = {}) {
    if (!LOG.some((x) => x.m === m)) return;
    cur = m;
    renderTabs();
    renderTable(opts.day);
    const tab = document.getElementById(`tab-${m}`);
    if (tab) tab.scrollIntoView({ block: "nearest", inline: "center" });
    if (opts.day) {
      const row = document.getElementById(`r-${opts.day}`);
      if (row) row.scrollIntoView({ block: "center" });
    } else if (opts.scroll) {
      $("#log").scrollIntoView();
    }
    if (opts.focus && tab) tab.focus();
  }

  function renderChips() {
    document.querySelectorAll(".chip[data-log]").forEach((a) => {
      const i = LOG.findIndex((x) => x.m === a.dataset.log);
      if (i < 0) return;
      const t = totals[i];
      a.textContent = `${L().log}: ${monthName(a.dataset.log)}${t == null ? "" : ` · ${fmtH(t)}`}`;
    });
  }

  // ---------- language ----------
  function setLang(l, save) {
    lang = l === "en" ? "en" : "sr";
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang === "en" ? "en" : "sr-Latn");
    document.title = L().title;
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", L().desc);
    document.querySelectorAll("[data-set-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setLang === lang)));
    if (save) {
      try { localStorage.setItem("lang", lang); } catch (e) {}
      try {
        const u = new URL(location.href);
        if (u.searchParams.has("lang")) { u.searchParams.set("lang", lang); history.replaceState(null, "", u); }
      } catch (e) {}
    }
    renderStats();
    renderHeat();
    renderReadout();
    renderTabs();
    renderTable();
    renderChips();
  }

  // ---------- events ----------
  document.querySelectorAll("[data-set-lang]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.setLang, true)));

  const hm = $("#hm");
  hm.addEventListener("click", (e) => {
    const m = e.target.closest(".hm-m");
    if (m) { openMonth(m.dataset.m, { scroll: true }); return; }
    const c = e.target.closest(".c[data-d]");
    if (c) pickDay(c.dataset.d);
  });
  hm.addEventListener("mouseover", (e) => {
    const c = e.target.closest(".c[data-d]");
    if (c && byDay.get(c.dataset.d)) pickDay(c.dataset.d);
  });

  $("#readout").addEventListener("click", (e) => {
    const a = e.target.closest("[data-open]");
    if (!a) return;
    e.preventDefault();
    openMonth(a.dataset.open.slice(0, 7), { day: a.dataset.open });
  });

  $("#tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-m]");
    if (b) openMonth(b.dataset.m);
  });
  $("#tabs").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const i = LOG.findIndex((x) => x.m === cur) + (e.key === "ArrowRight" ? 1 : -1);
    if (LOG[i]) openMonth(LOG[i].m, { focus: true });
  });
  $("#prev").addEventListener("click", () => { const i = LOG.findIndex((x) => x.m === cur); if (LOG[i - 1]) openMonth(LOG[i - 1].m); });
  $("#next").addEventListener("click", () => { const i = LOG.findIndex((x) => x.m === cur); if (LOG[i + 1]) openMonth(LOG[i + 1].m); });

  document.querySelectorAll(".chip[data-log]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    openMonth(a.dataset.log, { scroll: true });
  }));

  setLang(lang, false);
}
