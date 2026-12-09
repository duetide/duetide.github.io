/* Duetide interactive demo: core.
 *
 * A static re-creation of Duetide's web app for the public website. The screens read
 * frozen responses that Duetide's real API produced on public sample data
 * (data/demo.json) and the product's own English and Arabic message catalogs
 * (i18n/*.json). Nothing here talks to a server: every action changes state held
 * in memory, and "Reset demo" puts it back.
 *
 * This file: message formatting (a port of frontend/src/i18n/icu.ts and format.ts),
 * server sentences (serverText.ts), a small DOM helper, the demo clock and the router.
 */
(function () {
  "use strict";
  const SQ = (window.SQ = window.SQ || {});
  SQ.screens = {};

  /* ---------------------------------------------------------------- ICU-lite */
  const astCache = new Map();
  function parseMessage(src) {
    const hit = astCache.get(src);
    if (hit) return hit;
    let i = 0;
    const fail = (m) => {
      throw new Error(m + " at " + i);
    };
    const ws = () => {
      while (i < src.length && /\s/.test(src[i])) i++;
    };
    const ident = () => {
      ws();
      const s = i;
      while (i < src.length && /[^\s,{}]/.test(src[i])) i++;
      if (s === i) fail("name");
      return src.slice(s, i);
    };
    function message(inPlural, nested) {
      const out = [];
      let text = "";
      const flush = () => {
        if (text) out.push(text);
        text = "";
      };
      while (i < src.length) {
        const c = src[i];
        if (c === "}") {
          if (!nested) fail("}");
          break;
        }
        if (c === "{") {
          flush();
          i++;
          out.push(argument());
          continue;
        }
        if (c === "#" && inPlural) {
          flush();
          out.push({ t: "pound" });
          i++;
          continue;
        }
        text += c;
        i++;
      }
      flush();
      return out;
    }
    function options(inPlural) {
      const opts = {};
      ws();
      while (i < src.length && src[i] !== "}") {
        const key = ident();
        ws();
        if (src[i] !== "{") fail("{");
        i++;
        opts[key] = message(inPlural, true);
        i++;
        ws();
      }
      return opts;
    }
    function argument() {
      const name = ident();
      ws();
      if (src[i] === "}") {
        i++;
        return { t: "arg", name };
      }
      if (src[i] !== ",") fail(",");
      i++;
      const type = ident();
      ws();
      if (type === "plural" || type === "selectordinal" || type === "select") {
        i++;
        ws();
        let offset = 0;
        if (type !== "select" && src.startsWith("offset:", i)) {
          i += 7;
          ws();
          const m = /^\d+/.exec(src.slice(i));
          offset = Number(m[0]);
          i += m[0].length;
        }
        const opts = options(type !== "select");
        i++;
        if (type === "select") return { t: "select", name, options: opts };
        return { t: "plural", name, ordinal: type === "selectordinal", offset, options: opts };
      }
      let format = type;
      if (src[i] === ",") {
        i++;
        const s = i;
        while (i < src.length && src[i] !== "}") i++;
        format = type + "," + src.slice(s, i).trim();
      }
      i++;
      return { t: "arg", name, format };
    }
    const ast = message(false, false);
    astCache.set(src, ast);
    return ast;
  }

  const nfCache = new Map();
  function nf(locale, opts) {
    const k = locale + JSON.stringify(opts || {});
    let f = nfCache.get(k);
    if (!f) {
      try {
        f = new Intl.NumberFormat(locale, opts);
      } catch (e) {
        f = new Intl.NumberFormat("en-US", opts);
      }
      nfCache.set(k, f);
    }
    return f;
  }
  function renderAst(nodes, params, ctx, pound) {
    let out = "";
    for (const n of nodes) {
      if (typeof n === "string") out += n;
      else if (n.t === "pound") out += pound === null ? "#" : nf(ctx.num).format(pound);
      else if (n.t === "arg") {
        if (!(n.name in params)) {
          out += "{" + n.name + "}";
          continue;
        }
        const v = params[n.name];
        if (v === null || v === undefined) continue;
        if (typeof v === "number") {
          const style = n.format && n.format.startsWith("number,") ? n.format.slice(7) : undefined;
          const opts = style === "integer" ? { maximumFractionDigits: 0 } : style === "percent" ? { style: "percent" } : {};
          out += Number.isFinite(v) ? nf(ctx.num, opts).format(v) : String(v);
        } else out += String(v);
      } else if (n.t === "select") {
        const v = params[n.name];
        const key = v === null || v === undefined ? "other" : String(v);
        out += renderAst(n.options[key] || n.options.other, params, ctx, pound);
      } else {
        const raw = Number(params[n.name]);
        const num = Number.isFinite(raw) ? raw : 0;
        const exact = n.options["=" + num];
        if (exact) out += renderAst(exact, params, ctx, num - n.offset);
        else {
          let cat = "other";
          try {
            cat = new Intl.PluralRules(ctx.plural, { type: n.ordinal ? "ordinal" : "cardinal" }).select(num - n.offset);
          } catch (e) {
            /* keep other */
          }
          out += renderAst(n.options[cat] || n.options.other, params, ctx, num - n.offset);
        }
      }
    }
    return out;
  }
  function formatMessage(src, params, ctx) {
    if (!params && src.indexOf("{") < 0) return src;
    try {
      return renderAst(parseMessage(src), params || {}, ctx, null);
    } catch (e) {
      return src;
    }
  }

  /* ---------------------------------------------------------------- catalogs */
  SQ.catalogs = { en: null, ar: null };
  SQ.locale = "en";
  const intlNum = (l) => (l === "en" ? "en-US" : l);
  const intlDate = (l) => (l === "en" ? "en-GB" : l);

  /** t(namespace)(key, params): the product's own words; English when Arabic lacks a key. */
  function tFor(ns, locale) {
    const loc = locale || SQ.locale;
    const fn = (key, params) => {
      const cat = SQ.catalogs[loc] && SQ.catalogs[loc][ns];
      let src = cat && cat[key];
      let from = loc;
      if (src === undefined) {
        const en = SQ.catalogs.en && SQ.catalogs.en[ns];
        src = en && en[key];
        from = "en";
      }
      if (src === undefined) {
        if (window.console) console.warn("[demo i18n] missing " + ns + ":" + key);
        return key;
      }
      return formatMessage(src, params, { plural: from, num: intlNum(loc) });
    };
    fn.has = (key) => !!((SQ.catalogs[loc] && SQ.catalogs[loc][ns] && key in SQ.catalogs[loc][ns]) || (SQ.catalogs.en && SQ.catalogs.en[ns] && key in SQ.catalogs.en[ns]));
    fn.locale = loc;
    return fn;
  }
  SQ.t = tFor;
  SQ.formatMessage = formatMessage;

  /* ---------------------------------------------------------------- clock */
  // The demo's "now" is the moment the data was captured, so "Drafted 6 minutes ago",
  // the due-date ages and the sending window read as they did in the real product.
  SQ.nowMs = () => SQ.demoNow;

  /* ---------------------------------------------------------------- format */
  const DASH = "—";
  const toNumber = (v) => {
    if (v === null || v === undefined || v === "") return null;
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const parseDate = (d) => {
    if (d === null || d === undefined || d === "") return null;
    if (d instanceof Date) return d;
    if (typeof d === "number") return new Date(d);
    if (!/^\d{4}-\d{2}-\d{2}/.test(d)) return null;
    const x = new Date(/^\d{4}-\d{2}-\d{2}$/.test(d) ? d + "T00:00:00Z" : d);
    return Number.isNaN(x.getTime()) ? null : x;
  };
  const dfCache = new Map();
  function df(locale, opts) {
    const k = locale + JSON.stringify(opts);
    let f = dfCache.get(k);
    if (!f) {
      f = new Intl.DateTimeFormat(locale, Object.assign({ calendar: "gregory" }, opts));
      dfCache.set(k, f);
    }
    return f;
  }
  function makeFormat(locale) {
    const numLoc = intlNum(locale);
    const dateLoc = intlDate(locale);
    const isEn = locale === "en";
    const F = { locale };
    F.number = (n, opts) => (n === null || n === undefined || !Number.isFinite(n) ? DASH : nf(numLoc, opts || {}).format(n));
    F.money = (amount, currency, opts) => {
      const n = toNumber(amount);
      if (n === null) return DASH;
      const cur = currency || "AED";
      const o = opts || {};
      const cents = o.cents !== undefined ? o.cents : Math.round(n * 100) % 100 !== 0;
      try {
        return nf(numLoc, { style: "currency", currency: cur, currencyDisplay: "code", minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 })
          .format(n)
          .replace(/ /g, " ");
      } catch (e) {
        return cur + " " + F.number(n);
      }
    };
    F.percent = (p, digits) => {
      const d = digits || 0;
      if (p === null || p === undefined || !Number.isFinite(p)) return DASH;
      if (isEn) return (p * 100).toFixed(d) + "%";
      return F.number(p, { style: "percent", minimumFractionDigits: d, maximumFractionDigits: d });
    };
    F.date = (d, style) => {
      if (d === null || d === undefined || d === "") return DASH;
      const x = parseDate(d);
      if (!x) return String(d);
      const legacy = typeof style === "object" ? style : null;
      const s = legacy ? "auto" : style || "auto";
      const opts = { timeZone: "UTC" };
      if (s === "auto" || s === "weekday") {
        const showYear = legacy && legacy.year !== undefined ? legacy.year : x.getUTCFullYear() !== new Date(SQ.nowMs()).getUTCFullYear();
        opts.day = "numeric";
        opts.month = "short";
        if (showYear) opts.year = "numeric";
        if ((legacy && legacy.weekday) || s === "weekday") opts.weekday = "short";
      } else if (s === "monthYear") {
        opts.month = "long";
        opts.year = "numeric";
      } else opts.dateStyle = s;
      return df(dateLoc, opts).format(x);
    };
    F.dateRange = (a, b) => {
      if (!a || !b) return F.date(a || b);
      const da = parseDate(a);
      const db = parseDate(b);
      if (isEn) {
        if (da.getUTCMonth() === db.getUTCMonth() && da.getUTCFullYear() === db.getUTCFullYear()) return da.getUTCDate() + "–" + F.date(b);
        return F.date(a) + " – " + F.date(b);
      }
      const ty = new Date(SQ.nowMs()).getUTCFullYear();
      const showYear = da.getUTCFullYear() !== ty || db.getUTCFullYear() !== ty;
      try {
        return df(dateLoc, { day: "numeric", month: "short", year: showYear ? "numeric" : undefined, timeZone: "UTC" }).formatRange(da, db);
      } catch (e) {
        return F.date(a) + " – " + F.date(b);
      }
    };
    F.dateTime = (d, tz) => {
      const x = parseDate(d);
      if (!x) return DASH;
      return df(dateLoc, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: isEn ? false : undefined, timeZone: tz || undefined }).format(x);
    };
    F.time = (d, tz) => {
      const x = parseDate(d);
      if (!x) return DASH;
      return df(dateLoc, { hour: "2-digit", minute: "2-digit", hour12: isEn ? false : undefined, timeZone: tz || undefined }).format(x);
    };
    F.relative = (d) => {
      if (!d) return SQ.t("common", locale)("time.never");
      const x = parseDate(d);
      if (!x) return String(d);
      const diff = (x.getTime() - SQ.nowMs()) / 1000;
      const abs = Math.abs(diff);
      if (abs < 45) return SQ.t("common", locale)("time.justNow");
      const rtf = new Intl.RelativeTimeFormat(isEn ? "en" : numLoc, { numeric: "auto" });
      if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
      if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
      if (abs < 86400 * 45) return rtf.format(Math.round(diff / 86400), "day");
      return F.date(x);
    };
    F.days = (n, digits) => {
      if (n === null || n === undefined || !Number.isFinite(n)) return DASH;
      const v = Number(n.toFixed(digits === undefined ? 1 : digits));
      return SQ.t("common", locale)("unit.days", { count: v });
    };
    F.list = (items, type) => {
      try {
        return new Intl.ListFormat(numLoc, { style: "long", type: type || "conjunction" }).format(items);
      } catch (e) {
        return items.join(", ");
      }
    };
    return F;
  }
  const fmtCache = {};
  SQ.fmt = () => fmtCache[SQ.locale] || (fmtCache[SQ.locale] = makeFormat(SQ.locale));
  SQ.toNumber = toNumber;
  SQ.sumMoney = (vals) => vals.reduce((c, v) => c + Math.round((toNumber(v) || 0) * 100), 0) / 100;

  /* ---------------------------------------------------------------- server sentences */
  const KEYED = { stage: "stage", instead: "stage", method: "method", kind: "kind", source: "source", field: "field" };
  const isMsg = (v) => !!v && typeof v === "object" && typeof v.code === "string";
  function serverParams(t, F, raw) {
    const out = {};
    const cur = typeof raw.currency === "string" ? raw.currency : undefined;
    const word = (p, v) => (t.has(p + "." + v) ? t(p + "." + v) : String(v));
    Object.keys(raw).forEach((k) => {
      const v = raw[k];
      if (v === null || v === undefined) out[k] = "";
      else if (isMsg(v)) out[k] = serverText(v.code, v);
      else if (Array.isArray(v) && v.some(isMsg)) out[k] = v.map((x) => (isMsg(x) ? serverText("", x) : String(x))).join("; ");
      else if (k === "fields" && Array.isArray(v)) out[k] = F.list(v.map((x) => word("field", x)), "disjunction");
      else if (Array.isArray(v)) out[k] = F.list(v.map(String));
      else if (k === "date" || k === "end") out[k] = F.date(String(v));
      else if (k === "amount" || k === "stale_amount") out[k] = F.money(v, cur, { cents: true });
      else if (KEYED[k]) out[k] = word(KEYED[k], v);
      else if (typeof v === "number") out[k] = v;
      else out[k] = String(v);
    });
    return out;
  }
  /** A sentence the API wrote: translated from its code when known, else the API's English. */
  function serverText(english, msg) {
    const t = SQ.t("server");
    if (msg && msg.code && t.has(msg.code)) return t(msg.code, serverParams(t, SQ.fmt(), msg.params || {}));
    return english || "";
  }
  SQ.sv = serverText;
  SQ.sv.list = (english, msgs) => (english || []).map((e, i) => serverText(e, msgs && msgs[i]));
  SQ.sv.label = (key, fallback) => {
    const t = SQ.t("server");
    return t.has("label." + key) ? t("label." + key) : fallback || key;
  };

  /* ---------------------------------------------------------------- DOM */
  /** h("div.class#id", {attrs}, ...children): a real element. Falsy children are skipped. */
  function h(tag, props) {
    const m = /^([a-z0-9]+)?((?:[.#][\w-]+)*)$/i.exec(tag) || [];
    const el = document.createElement(m[1] || "div");
    (m[2] || "").replace(/([.#])([\w-]+)/g, (_, k, v) => {
      if (k === ".") el.classList.add(v);
      else el.id = v;
      return "";
    });
    let kids = Array.prototype.slice.call(arguments, 2);
    if (props && (typeof props !== "object" || props instanceof Node || Array.isArray(props))) {
      kids.unshift(props);
      props = null;
    }
    if (props) {
      Object.keys(props).forEach((k) => {
        const v = props[k];
        if (v === undefined || v === null || v === false) return;
        if (k === "class" || k === "className") String(v).split(/\s+/).filter(Boolean).forEach((c) => el.classList.add(c));
        else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
        else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === "html") el.innerHTML = v;
        else if (k === "value") el.value = v;
        else if (k === "checked") el.checked = !!v;
        else if (k === "disabled") el.disabled = !!v;
        else if (v === true) el.setAttribute(k, "");
        else el.setAttribute(k, String(v));
      });
    }
    append(el, kids);
    return el;
  }
  function append(el, kids) {
    kids.forEach((c) => {
      if (c === null || c === undefined || c === false || c === "") return;
      if (Array.isArray(c)) append(el, c);
      else if (c instanceof Node) el.appendChild(c);
      else el.appendChild(document.createTextNode(String(c)));
    });
  }
  SQ.h = h;
  // The Duetide mark (frontend/src/components/BrandMark.tsx): colours from the --mark-* tokens.
  SQ.brandMark = (size, cls) => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", "0 0 64 64");
    s.setAttribute("width", String(size));
    s.setAttribute("height", String(size));
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("focusable", "false");
    if (cls) s.setAttribute("class", cls);
    s.style.flexShrink = "0";
    s.style.display = "block";
    s.innerHTML = '<rect width="64" height="64" rx="16" style="fill:var(--mark-bg)"/>' +
      '<path d="M14 38c3-4 6-4 9 0s6 4 9 0 6-4 9 0 6 4 9 0" fill="none" stroke-width="5" stroke-linecap="round" style="stroke:var(--mark-fg)"/>' +
      '<path d="M14 48c3-4 6-4 9 0s6 4 9 0 6-4 9 0 6 4 9 0" fill="none" stroke-width="5" stroke-linecap="round" opacity=".6" style="stroke:var(--mark-fg)"/>' +
      '<path d="M32 10.5c-1.2 1.6-6.5 7.9-6.5 12.2a6.5 6.5 0 0 0 13 0c0-4.3-5.3-10.6-6.5-12.2z" stroke-width="2.4" paint-order="stroke" style="fill:var(--mark-drop);stroke:var(--mark-ring)"/>';
    return s;
  };
  SQ.frag = (...kids) => {
    const f = document.createDocumentFragment();
    append(f, kids);
    return f;
  };
  /** A translated sentence with nodes in its {slots}: rich(text, {name: node}). */
  SQ.slot = (name) => "\u0001" + name + "\u0001";
  SQ.rich = (text, nodes) => {
    const parts = text.split(/\u0001(\w+)\u0001/);
    return parts.map((p, i) => (i % 2 ? nodes[p] || null : p));
  };
  /** ICU-safe tags in a message ("<link>…</link>"). */
  SQ.richTags = (message, tags) => {
    const out = [];
    let last = 0;
    const re = /<(\w+)>([\s\S]*?)<\/\1>/g;
    let m;
    while ((m = re.exec(message))) {
      if (m.index > last) out.push(message.slice(last, m.index));
      out.push(tags[m[1]] ? tags[m[1]](m[2]) : m[2]);
      last = m.index + m[0].length;
    }
    if (last < message.length) out.push(message.slice(last));
    return out;
  };
  SQ.clone = (o) => JSON.parse(JSON.stringify(o));
  SQ.uid = (() => {
    let n = 0;
    return (p) => (p || "id") + "-" + ++n;
  })();

  /* ---------------------------------------------------------------- router */
  SQ.route = () => {
    const raw = (location.hash || "#/").slice(1) || "/";
    const [path, query] = raw.split("?");
    const params = new URLSearchParams(query || "");
    return { path, parts: path.split("/").filter(Boolean), params };
  };
  SQ.go = (path) => {
    const target = "#" + path;
    if (location.hash === target) SQ.render && SQ.render({ keepScroll: false });
    else location.hash = target;
  };
  SQ.reducedMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
})();
