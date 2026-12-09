/* Duetide interactive demo: rendering, routing and start-up. */
(function () {
  "use strict";
  const SQ = window.SQ;
  const h = SQ.h;

  function pageFor(route) {
    const p = route.parts;
    const S = SQ.screens;
    if (!p.length) return S.today();
    if (p[0] === "runs") return p[1] ? S.run(p[1]) : S.runs();
    if (p[0] === "customers") return p[1] ? S.customer(p[1]) : S.customers();
    if (S[p[0]] && ["replies", "assistant", "cash", "cheques", "activity", "results", "settings"].indexOf(p[0]) >= 0) return S[p[0]]();
    const t = SQ.t("shell");
    return SQ.Page({ title: t("notFound.title") }, SQ.Card(null, SQ.Empty({ title: t("notFound.body"), action: SQ.ButtonLink({ href: "/", variant: "primary" }, t("notFound.home")) })));
  }

  /** Where focus was, so a re-render (the whole screen is rebuilt) can put it back. */
  function focusKey() {
    const a = document.activeElement;
    if (!a || a === document.body || !document.getElementById("app").contains(a)) return null;
    if (a.id) return { id: a.id, sel: [a.selectionStart, a.selectionEnd] };
    const tour = a.getAttribute("data-tour");
    if (tour) return { q: '[data-tour="' + tour + '"]' };
    const all = Array.from(document.querySelectorAll("#app a[href], #app button, #app input, #app select, #app textarea, #app summary, #app [tabindex]"));
    return { idx: all.indexOf(a) };
  }
  function restoreFocus(k) {
    if (!k) return;
    let el = null;
    if (k.id) el = document.getElementById(k.id);
    else if (k.q) el = document.querySelector(k.q);
    else if (k.idx >= 0) el = Array.from(document.querySelectorAll("#app a[href], #app button, #app input, #app select, #app textarea, #app summary, #app [tabindex]"))[k.idx];
    if (el) {
      el.focus({ preventScroll: true });
      if (k.sel && el.setSelectionRange && typeof k.sel[0] === "number") {
        try {
          el.setSelectionRange(k.sel[0], k.sel[1]);
        } catch (e) {
          /* not a text input */
        }
      }
    }
  }

  let lastPath = null;
  SQ.render = (opts) => {
    const o = opts || {};
    const route = SQ.route();
    const routeChanged = route.path + "?" + route.params.toString() !== lastPath;
    const scroll = window.scrollY;
    const open = Array.from(document.querySelectorAll("#app details[open]")).map((d) => d.querySelector("summary") && d.querySelector("summary").textContent);
    const fk = focusKey();
    const app = document.getElementById("app");
    let page;
    try {
      page = pageFor(route);
    } catch (e) {
      if (window.console) console.error(e);
      page = SQ.Page({ title: "Duetide" }, SQ.Notice({ tone: "err" }, String(e && e.message)));
    }
    app.innerHTML = "";
    app.appendChild(SQ.Shell(page));
    // Disclosures the visitor opened stay open across re-renders of the same screen.
    if (!routeChanged) Array.from(app.querySelectorAll("details")).forEach((d) => {
      const s = d.querySelector("summary");
      if (s && open.indexOf(s.textContent) >= 0) d.open = true;
    });
    const title = app.querySelector("[data-page-title]");
    document.title = (title ? title.textContent + " · " : "") + "Duetide demo";
    if (routeChanged) {
      lastPath = route.path + "?" + route.params.toString();
      if (!o.tour) {
        window.scrollTo(0, 0);
        if (!o.initial && title) title.focus({ preventScroll: true });
      }
    } else if (o.keepScroll !== false) {
      window.scrollTo(0, scroll);
      if (!o.quiet) restoreFocus(fk);
    }
    if (SQ.focusAfterRender) {
      const el = document.querySelector(SQ.focusAfterRender);
      SQ.focusAfterRender = null;
      el && el.focus();
    }
    SQ.positionCoach && SQ.positionCoach();
  };

  SQ.setLocale = (l) => {
    SQ.locale = l === "ar" ? "ar" : "en";
    document.documentElement.lang = SQ.locale;
    document.documentElement.dir = SQ.locale === "ar" ? "rtl" : "ltr";
    SQ.store.set("saqia-demo-lang", SQ.locale);
    SQ.drawChrome();
    SQ.render({ keepScroll: true });
    SQ.drawCoach();
    SQ.positionCoach();
    const skip = document.getElementById("demo-skip");
    if (skip) skip.textContent = SQ.T("skipToDemo");
  };

  async function boot() {
    const loading = document.getElementById("demo-loading");
    const savedTheme = SQ.store.get("saqia-demo-theme");
    if (savedTheme === "light" || savedTheme === "dark") document.documentElement.setAttribute("data-theme", savedTheme);
    const params = new URLSearchParams(location.search);
    const lang = params.get("lang") || SQ.store.get("saqia-demo-lang") || ((navigator.language || "").toLowerCase().indexOf("ar") === 0 ? "ar" : "en");
    SQ.locale = lang === "ar" ? "ar" : "en";
    document.documentElement.lang = SQ.locale;
    document.documentElement.dir = SQ.locale === "ar" ? "rtl" : "ltr";
    try {
      const [data, en, ar] = await Promise.all(["data/demo.json", "i18n/en.json", "i18n/ar.json"].map((u) => fetch(u).then((r) => {
        if (!r.ok) throw new Error(u + " " + r.status);
        return r.json();
      })));
      SQ.data = data;
      SQ.catalogs.en = en;
      SQ.catalogs.ar = ar;
    } catch (e) {
      loading.textContent = SQ.T("loadFailed");
      loading.setAttribute("role", "alert");
      return;
    }
    SQ.demoNow = Date.parse(SQ.data.meta.demo_now);
    SQ.S = SQ.fresh();
    loading.remove();
    const skip = document.getElementById("demo-skip");
    skip.textContent = SQ.T("skipToDemo");
    skip.addEventListener("click", (e) => {
      e.preventDefault();
      SQ.setPanel(true, true);
    });
    const first = !SQ.store.get("saqia-demo-seen");
    SQ.panelOpen = first && window.innerWidth >= 1024;
    document.body.classList.toggle("demo-panelOpen", SQ.panelOpen);
    SQ.drawChrome();
    SQ.render({ initial: true });
    if (SQ.panelOpen) SQ.store.set("saqia-demo-seen", "1");
    window.addEventListener("hashchange", () => {
      SQ.closeAllSheets();
      SQ.render();
    });
    const j = params.get("journey");
    if (j) SQ.startJourney(j, params.get("autoplay") === "1");
  }
  SQ.screens = SQ.screens || {};
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
