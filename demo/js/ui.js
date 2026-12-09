/* Duetide interactive demo: the building blocks of the real app's screens
 * (frontend/src/components/ui.tsx, labels.ts and components/evidence/*), as DOM functions.
 * Class names are the product's CSS-module classes with a prefix (see app.css). */
(function () {
  "use strict";
  const SQ = window.SQ;
  const h = SQ.h;
  const t = (ns) => SQ.t(ns);

  /* ---------------------------------------------------------------- labels.ts */
  const tl = (k) => SQ.t("labels")(k);
  const ACTION_LOOK = {
    drafted: ["neutral", "○"], awaiting_approval: ["accent", "◐"], approved: ["accent", "◑"], sending: ["accent", "↗"], sent: ["ok", "✓", 1],
    delivered: ["ok", "✓✓", 1], read: ["ok", "✓✓", 1], rejected: ["neutral", "–"], skipped: ["neutral", "–"], failed: ["err", "!"],
    cancelled: ["neutral", "×"], superseded: ["neutral", "↻"],
  };
  SQ.actionStatus = (s) => {
    const l = ACTION_LOOK[s] || ["neutral", ""];
    return { tone: l[0], glyph: l[1], label: tl("actionStatus." + s + ".label"), hint: l[2] ? tl("actionStatus." + s + ".hint") : undefined };
  };
  const RUN_LOOK = { queued: ["neutral", "○"], running: ["accent", "◐"], awaiting_approval: ["warn", "◐"], sending: ["accent", "↗"], completed: ["ok", "✓"], partial: ["warn", "!"], failed: ["err", "!"], cancelled: ["neutral", "×"] };
  SQ.runStatus = (s) => {
    const l = RUN_LOOK[s] || ["neutral", ""];
    return { tone: l[0], glyph: l[1], label: tl("runStatus." + s + ".label") };
  };
  SQ.riskLook = (r) => ({ tone: { low: "ok", medium: "warn", high: "err" }[r] || "neutral", label: tl("risk." + r + ".label") });
  SQ.METHOD = (m) => tl("method." + m);
  SQ.VERDICT = (v) => tl("verdict." + v);
  const BEH = { steady: ["ok", "●"], slowing: ["warn", "↘"], improving: ["ok", "↗"], not_enough_history: ["neutral", "○"] };
  SQ.behaviourLook = (s) => {
    const l = BEH[s] || BEH.not_enough_history;
    return { tone: l[0], glyph: l[1], label: tl("behaviour." + (BEH[s] ? s : "not_enough_history") + ".label") };
  };
  const REPLY = { promise: ["accent", "◷"], paid: ["ok", "✓"], dispute: ["err", "!"], callback: ["warn", "☏"] };
  SQ.replyKind = (k) => ({ tone: REPLY[k][0], glyph: REPLY[k][1], label: tl("replyKind." + k + ".label") });
  SQ.roleLabel = (r) => (r === "api" ? tl("role.api") : tl("role." + r + ".label"));
  SQ.STAGES = [
    ["sync", ["sync", "ingest"]], ["score", ["score", "forecast"]], ["plan", ["plan"]], ["draft", ["draft"]],
    ["approve", ["approve", "approval", "gate", "await_approval"]], ["send", ["send", "sending"]], ["done", ["verify", "done", "complete"]],
  ];

  /** errorText for an API error body ({detail, code}), in the reader's language (lib/labels.ts). */
  SQ.errorText = (body, status) => {
    const te = t("errors");
    const code = body && body.code;
    const GENERIC = ["bad_request", "validation_failed", "conflict", "forbidden", "payload_too_large", "unsupported_media_type"];
    const STATUS_ONLY = ["unauthorized", "not_found", "internal_error", "rate_limited", "plan_limit_exceeded", "permission_denied"];
    const specific = !!code && GENERIC.indexOf(code) < 0 && STATUS_ONLY.indexOf(code) < 0 && te.has("code." + code);
    if (SQ.locale === "en") return (body && body.detail) || (specific ? te("code." + code) : te("kind.unknown"));
    if (specific) return te("code." + code);
    if (status === 403) return te("kind.forbidden", { brand: "Duetide" });
    return (body && body.detail) || te("kind.unknown");
  };

  /* ---------------------------------------------------------------- ui.tsx */
  SQ.Page = ({ title, subtitle, actions, back }, ...children) => {
    const wrap = h("div.ui-page");
    if (back) wrap.appendChild(h("a.ui-back", { href: "#" + back.href }, h("span", { "aria-hidden": "true" }, "‹"), " " + back.label));
    const head = h("header.ui-pageHeader", h("div", { style: { minWidth: "0" } }, h("h1.ui-largeTitle", { tabindex: "-1", "data-page-title": "" }, title), subtitle ? h("p.ui-subtitle", subtitle) : null));
    if (actions) head.appendChild(h("div.ui-headerActions", actions));
    wrap.appendChild(head);
    children.forEach((c) => c && wrap.appendChild(c instanceof Node ? c : SQ.frag(c)));
    return wrap;
  };
  SQ.Section = ({ title, action, footer, id, level } = {}, ...children) => {
    const hid = id || SQ.uid("sec");
    const sec = h("section.ui-section", { "aria-labelledby": title ? hid : undefined, "data-section": id || undefined });
    if (title || action) {
      sec.appendChild(h("div.ui-sectionHeader", title ? h(level === 3 ? "h3.ui-sectionTitle" : "h2.ui-sectionTitle", { id: hid }, title) : null, action ? h("div.ui-sectionAction", action) : null));
    }
    children.forEach((c) => c && sec.appendChild(c instanceof Node ? c : SQ.frag(c)));
    if (footer) sec.appendChild(h("p.ui-sectionFooter", footer));
    return sec;
  };
  SQ.Card = (props, ...children) => h("div.ui-card" + (props && props.tight ? ".ui-cardTight" : ""), Object.assign({ "data-card": "" }, props && props.attrs), children);
  SQ.List = (label, ...rows) => h("ul.ui-list", { "data-card": "", "aria-label": label || undefined }, rows);
  SQ.Row = ({ title, sub, trail, lead, href, onClick, attrs }) => {
    const inner = [lead, h("div.ui-rowMain", title ? h("div.ui-rowTitle", title) : null, sub ? h("div.ui-rowSub", sub) : null), trail ? h("div.ui-rowTrail", trail) : null];
    if (href || onClick) inner.push(h("span.ui-chevron", { "aria-hidden": "true" }, "›"));
    if (href) return h("li", { style: { display: "contents" } }, h("a.ui-row", Object.assign({ href: "#" + href }, attrs), inner));
    if (onClick) return h("li", { style: { display: "contents" } }, h("button.ui-row", Object.assign({ type: "button", onclick: onClick }, attrs), inner));
    return h("li.ui-row", attrs || {}, inner);
  };
  SQ.Button = ({ variant, large, block, busy, disabled, onClick, label, attrs }, ...children) =>
    h(
      "button.ui-button.ui-" + (variant || "secondary") + (large ? ".ui-large" : "") + (block ? ".ui-block" : ""),
      Object.assign({ type: "button", onclick: onClick, disabled: disabled || busy, "aria-busy": busy ? "true" : undefined, "aria-label": label }, attrs),
      busy ? h("span.ui-spinner", { "aria-hidden": "true" }) : null,
      children
    );
  SQ.ButtonLink = ({ href, variant, large }, ...children) => h("a.ui-button.ui-" + (variant || "secondary") + (large ? ".ui-large" : ""), { href: "#" + href }, children);
  SQ.Badge = ({ tone, glyph, title }, ...children) =>
    h("span.ui-badge", { "data-tone": tone || "neutral", title }, glyph ? h("span.ui-glyph", { "aria-hidden": "true" }, glyph) : null, children);
  SQ.Segmented = ({ label, options, value, onChange, disabled }) => {
    const group = h("div.ui-segmented", { role: "radiogroup", "aria-label": label });
    const btns = options.map((o, i) =>
      h(
        "button.ui-segment",
        {
          type: "button", role: "radio", "aria-checked": String(o.value === value), tabindex: o.value === value ? "0" : "-1", disabled,
          "data-value": o.value,
          onclick: () => onChange(o.value),
          onkeydown: (e) => {
            let n = -1;
            const rtl = document.documentElement.dir === "rtl";
            const fwd = rtl ? "ArrowLeft" : "ArrowRight";
            const bwd = rtl ? "ArrowRight" : "ArrowLeft";
            if (e.key === fwd || e.key === "ArrowDown") n = (i + 1) % options.length;
            if (e.key === bwd || e.key === "ArrowUp") n = (i - 1 + options.length) % options.length;
            if (n >= 0) {
              e.preventDefault();
              SQ.focusAfterRender = '[role="radiogroup"][aria-label="' + label.replace(/"/g, '\\"') + '"] [data-value="' + options[n].value + '"]';
              onChange(options[n].value);
            }
          },
        },
        o.label
      )
    );
    btns.forEach((b) => group.appendChild(b));
    return group;
  };
  SQ.Field = (label, control, { hint, error } = {}) => {
    const id = control.id || SQ.uid("f");
    control.id = id;
    const desc = [];
    const out = h("div.ui-field", h("label.ui-fieldLabel", { for: id }, label), control);
    if (hint) {
      desc.push(id + "-hint");
      out.appendChild(h("span.ui-fieldHint", { id: id + "-hint" }, hint));
    }
    if (error) {
      desc.push(id + "-err");
      out.appendChild(h("span.ui-fieldError", { id: id + "-err", role: "alert" }, error));
    }
    if (desc.length) control.setAttribute("aria-describedby", desc.join(" "));
    return out;
  };
  SQ.Switch = ({ checked, label, disabled, onChange }) =>
    h("button.ui-switch", { type: "button", role: "switch", "aria-checked": String(!!checked), "aria-label": label, disabled, onclick: () => onChange && onChange(!checked) });
  SQ.Notice = ({ tone, glyph, attrs }, ...children) => {
    const tn = tone || "neutral";
    const g = glyph || (tn === "err" || tn === "warn" ? "!" : tn === "ok" ? "✓" : "i");
    return h("div.ui-notice", Object.assign({ "data-tone": tn, role: tn === "err" ? "alert" : "status" }, attrs), h("span.ui-noticeGlyph", { "aria-hidden": "true" }, g), h("div.ui-noticeBody", children));
  };
  SQ.Empty = ({ title, body, action }) => h("div.ui-empty", h("p.ui-emptyTitle", title), body ? h("p.ui-emptyBody", body) : null, action || null);
  SQ.Stat = ({ label, value, sub, attrs }) => h("div.ui-stat", attrs || {}, h("span.ui-statLabel", label), h("span.ui-statValue", value), sub ? h("span.ui-statSub", sub) : null);
  SQ.Progress = ({ value, max, label, tone }) => {
    const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
    return h("div.ui-progress", { role: "progressbar", "aria-label": label, "aria-valuenow": value, "aria-valuemin": 0, "aria-valuemax": max }, h("div.ui-progressFill", { "data-tone": tone, style: { width: pct + "%" } }));
  };
  SQ.Spinner = (label) => h("span", { role: "status" }, h("span.ui-spinner", { "aria-hidden": "true" }), label ? h("span.srOnly", label) : null);

  /** A sheet: the product's native <dialog> (focus trap and Escape for free). */
  SQ.openSheet = ({ title, body, footer, wide, onClose, id }) => {
    const dlg = h("dialog.ui-sheet", { "data-size": wide ? "wide" : undefined, "aria-labelledby": "sheet-title", "data-sheet": id || "" });
    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;
      try {
        dlg.close();
      } catch (e) {
        /* already closed */
      }
      dlg.remove();
      onClose && onClose();
    };
    dlg.appendChild(h("div.ui-sheetHeader", h("h2.ui-sheetTitle#sheet-title", title), SQ.Button({ variant: "plain", onClick: close }, t("common")("action.close"))));
    dlg.appendChild(h("div.ui-sheetBody", body));
    if (footer) dlg.appendChild(h("div.ui-sheetFooter", footer));
    dlg.addEventListener("cancel", (e) => {
      e.preventDefault();
      close();
    });
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) close();
    });
    document.getElementById("sheets").appendChild(dlg);
    dlg.showModal();
    SQ.openSheets.push(close);
    return { el: dlg, close };
  };
  SQ.openSheets = [];
  SQ.closeAllSheets = () => {
    const all = SQ.openSheets.splice(0);
    all.forEach((c) => c());
  };

  /* ---------------------------------------------------------------- evidence/* */
  const KINDS = ["fact", "estimate", "prediction", "ai_interpretation", "unverified"];
  const LOOK = { fact: ["ok", "✓"], estimate: ["neutral", "≈"], prediction: ["accent", "↗"], ai_interpretation: ["accent", "✦"], unverified: ["warn", "?"] };
  SQ.asEvidence = (x) => (x && typeof x === "object" && !Array.isArray(x) && KINDS.indexOf(x.kind) >= 0 ? x : null);
  SQ.pickEvidence = (...c) => {
    for (const x of c) if (SQ.asEvidence(x)) return x;
    return null;
  };
  const textOf = (item, msg) => {
    if (item === null || item === undefined) return msg ? SQ.sv("", msg) : "";
    if (typeof item === "string") return SQ.sv(item, msg || null).trim();
    if (typeof item === "object" && item.code) return SQ.sv(item.text || item.english || "", { code: item.code, params: item.params || null }).trim();
    return "";
  };
  const textList = (items, msgs) => (Array.isArray(items) ? items.map((it, i) => textOf(it, msgs && msgs[i])).filter(Boolean) : []);
  const ageWords = (days) => (days < 1 ? ["age.today", 0] : days < 60 ? ["age.days", days] : days < 730 ? ["age.months", Math.round(days / 30.44)] : ["age.years", Math.floor(days / 365.25)]);
  SQ.ageWords = ageWords;
  function daysSince(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    if (!m) return null;
    const now = new Date(SQ.nowMs());
    return Math.max(0, Math.round((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) - Date.UTC(+m[1], +m[2] - 1, +m[3])) / 86400000));
  }
  SQ.EvidenceBadge = (kind) => {
    const te = t("evidence");
    const l = LOOK[kind] || LOOK.unverified;
    const label = te("kind." + kind);
    const explain = te("kindExplain." + kind);
    return h("span", { role: "img", "aria-label": te("kindAria", { kind: label, explain }), "data-kind": kind }, h("span", { "aria-hidden": "true" }, SQ.Badge({ tone: l[0], glyph: l[1], title: explain }, label)));
  };
  SQ.FreshnessStamp = (e, { short, help } = {}) => {
    const te = t("evidence");
    const F = SQ.fmt();
    const days = typeof e.data_age_days === "number" ? Math.max(0, e.data_age_days) : daysSince(e.as_of);
    const date = e.as_of ? F.date(e.as_of, { year: true }) : null;
    const w = days !== null ? ageWords(days) : null;
    const age = w ? te(w[0], { count: w[1] }) : null;
    const stale = e.stale === true;
    if (!date && !stale) return null;
    let text;
    if (stale && !date) text = te("fresh.staleNoDate");
    else if (stale && short) text = te("fresh.staleShort", { date });
    else if (stale) text = age ? te("fresh.stale", { date, age }) : te("fresh.staleShort", { date });
    else text = age ? te("fresh.asOfAge", { date, age }) : te("fresh.asOf", { date });
    return h("span.ev-block", { style: { gap: "2px" } }, h("span.ev-stamp", { "data-stale": stale ? "true" : undefined }, h("span.ev-stampGlyph", { "aria-hidden": "true" }, stale ? "!" : "◷"), h("time", { datetime: e.as_of }, text)), stale && help ? h("span.ev-staleHelp", te("fresh.staleHelp")) : null);
  };
  SQ.EvidenceLine = (raw) => {
    const e = SQ.asEvidence(raw);
    if (!e) return null;
    const failed = (e.checks || []).filter((c) => c && c.passed === false).length;
    return h("span.ev-line", SQ.EvidenceBadge(e.kind), SQ.FreshnessStamp(e, { short: true }), failed ? SQ.Badge({ tone: "err", glyph: "✗" }, t("evidence")("check.failedCount", { count: failed })) : null);
  };
  function inputValue(F, input) {
    const v = input.value;
    if (v === null || v === undefined || v === "") return "";
    const n = typeof v === "number" ? v : typeof v === "string" && /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : null;
    switch (input.type) {
      case "money":
        return input.currency ? F.money(v, input.currency) : n !== null ? F.number(n, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : String(v);
      case "count":
        return n !== null ? F.number(n) : String(v);
      case "days":
        return n !== null ? F.days(n, 0) : String(v);
      case "share":
        return n !== null ? F.percent(n) : String(v);
      case "date":
        return typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v) ? F.date(v.slice(0, 10), { year: true }) : String(v);
      case "text":
        return typeof v === "object" ? "" : String(v);
    }
    if (typeof v === "number") return input.currency ? F.money(v, input.currency) : F.number(v);
    if (input.currency && /^-?\d+(\.\d+)?$/.test(v)) return F.money(v, input.currency);
    if (/^\d{4}-\d{2}-\d{2}/.test(v)) return F.date(v.slice(0, 10), { year: true });
    return String(v);
  }
  SQ.HowCalculated = (raw, label) => {
    const e = SQ.asEvidence(raw);
    if (!e) return null;
    const te = t("evidence");
    const server = t("server");
    const F = SQ.fmt();
    const english = typeof e.method_text === "string" ? e.method_text : typeof e.method === "string" ? e.method : "";
    const method = e.method && typeof e.method === "object" && e.method.code ? SQ.sv(english, e.method) : english;
    const inputs = Array.isArray(e.inputs) ? e.inputs.filter((i) => i && typeof i.label_code === "string") : [];
    const assumptions = textList(e.assumptions, e.assumptions_msgs);
    const limitations = textList(e.limitations, e.limitations_msgs);
    const checks = (e.checks || []).filter((c) => c && typeof c.code === "string" && typeof c.passed === "boolean");
    const body = h("div.ev-body", h("p.ev-kindLine", SQ.EvidenceBadge(e.kind), h("span", te("kindExplain." + e.kind))));
    if (method) body.appendChild(h("div.ev-part", h("p.ev-heading", te("how.method")), h("p", { dir: "auto" }, method)));
    if (inputs.length)
      body.appendChild(
        h("div.ev-part", h("p.ev-heading", te("how.inputs")),
          h("ul.ev-sources", inputs.map((i) => {
            const lab = server.has(i.label_code) ? SQ.sv(i.label || "", { code: i.label_code, params: i.label_params || {} }) : i.label || i.label_code;
            const val = inputValue(F, i);
            const src = i.source_msg ? SQ.sv(i.source || "", i.source_msg) : i.source;
            return h("li", h("span.ev-sourceLabel", lab), val ? h("span.ev-sourceValue", h("bdi", val)) : null, src ? h("span.ev-sourceFrom", { dir: "auto" }, src) : null);
          })))
      );
    if (assumptions.length) body.appendChild(h("div.ev-part", h("p.ev-heading", te("how.assumptions")), h("ul.ev-bullets", assumptions.map((x) => h("li", { dir: "auto" }, x)))));
    if (limitations.length) body.appendChild(h("div.ev-part", h("p.ev-heading", te("how.limitations")), h("ul.ev-bullets", limitations.map((x) => h("li", { dir: "auto" }, x)))));
    if (checks.length)
      body.appendChild(
        h("div.ev-part", h("p.ev-heading", te("how.checks")),
          h("ul.ev-checks", checks.map((c) => {
            const title = te.has("checkName." + c.code) ? te("checkName." + c.code) : server.has(c.code) ? SQ.sv(c.label || "", { code: c.code, params: c.params || {} }) : c.label || "";
            const detail = c.detail_msg ? SQ.sv(c.detail || "", c.detail_msg) : c.detail || "";
            const head = title || detail || c.code;
            return h("li", { "data-passed": String(c.passed) }, h("span.ev-checkMark", { "aria-hidden": "true" }, c.passed ? "✓" : "✗"),
              h("span.ev-checkText", h("strong", (c.passed ? te("check.passed") : te("check.failed")) + ":"), " ", h("span", { dir: "auto" }, head), detail && detail !== head ? h("span.ev-checkDetail", { dir: "auto" }, detail) : null));
          })))
      );
    if (e.as_of || e.stale) body.appendChild(h("div.ev-part", h("p.ev-heading", te("how.freshness")), SQ.FreshnessStamp(e, { help: true })));
    return h("details.ev-how", { "data-testid": "how-calculated" }, h("summary", label || te("how.summary")), body);
  };
  SQ.EvidenceBlock = (raw, { label, help } = {}) => {
    const e = SQ.asEvidence(raw);
    if (!e) return null;
    return h("div.ev-block", { "data-testid": "evidence" }, SQ.EvidenceLine(e), help && e.stale === true ? h("span.ev-staleHelp", t("evidence")("fresh.staleHelp")) : null, SQ.HowCalculated(e, label));
  };
  SQ.DataAgeNotice = (age) => {
    if (!age || age.stale !== true) return null;
    const te = t("evidence");
    const F = SQ.fmt();
    const w = typeof age.days === "number" ? ageWords(age.days) : null;
    const fb = age.newest && w ? te("fresh.stale", { date: F.date(age.newest, { year: true }), age: te(w[0], { count: w[1] }) }) : te("fresh.staleNoDate");
    return h("div", { style: { marginBlockEnd: "16px" } }, SQ.Notice({ tone: "warn" }, h("span", { dir: "auto" }, SQ.sv(age.message || fb, age.message_msg))));
  };

  /* Skipped customers, grouped (evidence/SkipReasons.tsx). */
  SQ.groupSkips = (items) => {
    const by = new Map();
    items.forEach((sc) => {
      let key = sc.reason;
      let why = [];
      if (sc.reason === "no_channel") {
        const p = (sc.detail_msg && sc.detail_msg.params) || {};
        const w = Array.isArray(p.why) ? p.why : [];
        key = "no_channel|" + (p.stage || "") + "|" + w.map((x) => (x && x.code ? x.code + ":" + ((x.params && (x.params.channel || x.params.stage)) || "") : String(x))).join(",");
        why = w.filter((x) => x && x.code).map((x) => x.code);
      }
      const g = by.get(key);
      if (g) g.items.push(sc);
      else by.set(key, { key, reason: sc.reason, items: [sc], why });
    });
    return Array.from(by.values()).sort((a, b) => b.items.length - a.items.length);
  };
  SQ.skipTitle = (g) => {
    const te = t("evidence");
    const first = g.items[0];
    if (g.reason !== "no_channel" && te.has("skip.reason." + g.reason)) return te("skip.reason." + g.reason, { days: 365 });
    return SQ.sv(first.detail, first.detail_msg) || first.detail || g.reason;
  };
  SQ.SkipReasons = (groups, { limit, active, onShow } = {}) => {
    const te = t("evidence");
    const shown = typeof limit === "number" ? groups.slice(0, limit) : groups;
    if (!shown.length) return null;
    return h("ul.ev-groups", shown.map((g) => {
      const fix = g.reason === "no_channel" && (g.why.indexOf("chan.no_email") >= 0 || g.why.indexOf("chan.no_phone") >= 0) ? { href: "/customers", label: te("skip.fix.contacts"), help: te("skip.fix.contactsHelp") } : null;
      return h("li.ev-group", { "data-reason": g.reason },
        h("span", { style: { minWidth: "0" } }, h("span.ev-groupCount", te("skip.groupCount", { count: g.items.length })), h("span.ev-groupReason", { dir: "auto" }, SQ.skipTitle(g))),
        h("span.ev-groupActions", fix ? SQ.ButtonLink({ href: fix.href, variant: "primary" }, fix.label) : null,
          onShow ? SQ.Button({ variant: "plain", onClick: () => onShow(active === g.key ? null : g.key), attrs: { "aria-pressed": String(active === g.key) } }, active === g.key ? te("skip.showAll") : te("skip.showGroup", { count: g.items.length })) : null),
        fix && fix.help ? h("span.ev-groupFixHelp", fix.help) : null);
    }));
  };

  /* "beyond the forecast limit" (evidence/model.ts). */
  SQ.beyondForecastLimit = (iso) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    return !!m && Date.UTC(+m[1], +m[2] - 1, +m[3]) - SQ.nowMs() > 365 * 86400000;
  };
})();
