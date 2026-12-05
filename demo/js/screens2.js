/* Saqia interactive demo: Replies, Assistant, Cash, Cheques, Activity, Results and Settings
 * (with the import screen of Settings → Connections). */
(function () {
  "use strict";
  const SQ = window.SQ;
  const h = SQ.h;
  const D = () => SQ.data;
  const S = () => SQ.S;
  const tz = () => SQ.tz();
  const svg = (tag, attrs, kids) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs || {}).forEach((k) => attrs[k] !== undefined && el.setAttribute(k, attrs[k]));
    (kids || []).forEach((k) => k && el.appendChild(typeof k === "string" ? document.createTextNode(k) : k));
    return el;
  };

  /* ---------------------------------------------------------------- Replies */
  SQ.screens.replies = () => {
    const t = SQ.t("replies");
    const ui = S().ui;
    const items = S().replies.filter((r) => r.status === ui.repliesFilter);
    return SQ.Page({ title: t("title"), subtitle: t("subtitle"), actions: SQ.Segmented({ label: t("filter.label"), value: ui.repliesFilter, onChange: (v) => {
      ui.repliesFilter = v;
      ui.repliesNotice = null;
      SQ.render();
    }, options: [{ value: "open", label: t("filter.open") }, { value: "handled", label: t("filter.handled") }] }) },
      ui.repliesNotice ? h("div", { style: { marginBottom: "16px" } }, SQ.Notice({ tone: "ok" }, ui.repliesNotice)) : null,
      SQ.Section({}, !items.length
        ? SQ.Card(null, SQ.Empty({ title: ui.repliesFilter === "open" ? t("empty.open.title") : t("empty.handled.title"), body: ui.repliesFilter === "open" ? t("empty.open.body") : t("empty.handled.body") }))
        : h("div.rk-replyList", { "aria-label": ui.repliesFilter === "open" ? t("list.open", { count: items.length }) : t("list.handled", { count: items.length }) }, items.map((rp) => SQ.ReplyCard(rp, { onResolve: (x) => {
          SQ.markHandled(x.id);
          ui.repliesNotice = t("resolvedFrom", { customer: x.customer_name });
          SQ.render();
        } }))),
      !SQ.can("ledger:write") ? h("p.rk-fine", { style: { marginTop: "12px" } }, t("readOnly")) : null));
  };

  /* ---------------------------------------------------------------- Assistant */
  function inline(text, cites) {
    const out = [];
    const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\](?!\())/g;
    let last = 0;
    let m;
    while ((m = re.exec(text))) {
      if (m.index > last) out.push(text.slice(last, m.index));
      const tok = m[0];
      if (tok.startsWith("**")) out.push(h("strong", tok.slice(2, -2)));
      else if (tok.startsWith("`")) out.push(h("code", tok.slice(1, -1)));
      else {
        const ref = tok.slice(1, -1);
        out.push(cites && cites.get(ref.trim()) ? h("span.as-cite", { title: ref, dir: "auto", "data-testid": "citation" }, ref) : tok);
      }
      last = m.index + tok.length;
    }
    if (last < text.length) out.push(text.slice(last));
    return out;
  }
  function Answer(text, check) {
    const cites = check ? new Map(check.claims.filter((c) => c.kind === "citation").map((c) => [c.text.trim(), c.verified])) : null;
    const lines = text.split("\n");
    const blocks = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (/^\s*\|.*\|\s*$/.test(line)) {
        const rows = [];
        while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
          const cells = lines[i].trim().slice(1, -1).split("|").map((c) => c.trim());
          if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
          i++;
        }
        const head = rows.shift();
        blocks.push(h("div.as-tableWrap", h("table.as-table", head ? h("thead", h("tr", head.map((c) => h("th", { dir: "auto" }, inline(c, cites))))) : null, h("tbody", rows.map((r) => h("tr", r.map((c) => h("td", { dir: "auto" }, inline(c, cites)))))))));
        continue;
      }
      if (line.trim()) {
        const hd = /^#{1,4} (.*)/.exec(line);
        blocks.push(h("p", { dir: "auto" }, hd ? h("strong", inline(hd[1], cites)) : inline(line, cites)));
      }
      i++;
    }
    return h("div.as-answer", blocks);
  }
  function AnswerCard(content, progress) {
    const t = SQ.t("assistant");
    const F = SQ.fmt();
    const check = content.verification;
    const done = progress >= 1;
    const tools = content.tools.map((x, k) => Object.assign({}, x, { running: !done && progress < 0.4 + k * 0.1 }));
    const label = (name) => (t.has("tool." + name) ? t("tool." + name) : name);
    const text = done ? content.text : content.text.slice(0, Math.floor(content.text.length * Math.max(0, (progress - 0.45) / 0.55)));
    return h("div", { "data-testid": "assistant-answer", "data-tour": "assistant-answer" },
      h("ul.as-steps", { "aria-label": t("steps.label"), "data-tour": "assistant-steps" }, tools.map((x) => h("li.as-step", h("span", { "aria-hidden": "true" }, x.running ? "◌" : x.ok ? "✓" : "✕"), h("span.as-stepName", label(x.name)), h("span", { dir: "auto" }, x.running ? "…" : x.summary)))),
      done && check ? h("div.as-side", { "data-tour": "assistant-check" }, SQ.EvidenceBlock(check.evidence, { label: t("verify.how") }), h("span.as-itemSub", check.status === "verified" ? t("verify.summaryVerified", { count: check.found }) : t("verify.summaryNone"))) : null,
      text ? Answer(text, done ? check : null) : SQ.Spinner(t("chat.thinking")),
      done && check && check.sources.length ? h("details.as-side", { open: true, "data-tour": "assistant-sources" }, h("summary", t("sources.title", { count: check.sources.length })),
        h("ul.as-list", check.sources.map((src) => h("li.as-item", h("span.as-itemMain", { style: { cursor: "default" } }, h("span.as-itemName", src.kind === "ledger" ? t("sources.ledger", { brand: "Saqia" }) : src.label)))))) : null,
      done ? h("span.as-itemSub", t("meta.line", { model: content.model, seconds: F.number(content.seconds), steps: content.steps })) : null);
  }
  SQ.playAnswer = () => {
    const ui = S().ui;
    ui.assistantOpen = true;
    if (SQ.reducedMotion() || SQ.tourFast) {
      ui.assistantProgress = 1;
      SQ.render();
      return;
    }
    ui.assistantProgress = 0;
    const start = performance.now();
    const tick = () => {
      if (!S().ui.assistantOpen || SQ.route().path !== "/assistant") return;
      S().ui.assistantProgress = Math.min(1, (performance.now() - start) / 2600);
      SQ.render({ keepScroll: true, quiet: true });
      if (S().ui.assistantProgress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  SQ.screens.assistant = () => {
    const t = SQ.t("assistant");
    const F = SQ.fmt();
    const ui = S().ui;
    const A = D().assistant;
    const conv = A.conversation;
    const q = conv.messages[0].content.text;
    const ans = conv.messages[1].content;
    const sideFiles = h("section.as-panel", { "aria-label": t("files.title") }, h("div.as-panelHead", h("h2", t("files.title")), SQ.Button({ variant: "secondary", onClick: () => SQ.toast(SQ.T("notInDemo", { what: SQ.T("whatUpload") })) }, t("files.upload"))), h("p.as-itemSub", t("files.empty")));
    const sideConvs = h("section.as-panel", { "aria-label": t("conversations.title") }, h("div.as-panelHead", h("h2", t("conversations.title"))),
      h("ul.as-list", h("li.as-item", { "data-active": ui.assistantOpen ? "yes" : undefined }, h("button.as-itemMain", { type: "button", "data-tour": "assistant-conversation", onclick: () => {
        ui.assistantOpen = true;
        ui.assistantProgress = 1;
        SQ.render();
      } }, h("span.as-itemName", { dir: "auto" }, conv.title), h("span.as-itemSub", F.dateTime(conv.updated_at, tz()))))));
    const messages = h("div.as-messages", { "aria-live": "polite" });
    if (!ui.assistantOpen) {
      messages.appendChild(h("div.as-side", h("p.as-itemSub", t("chat.intro")), h("div.as-suggestions", ["suggestion.summarise", "suggestion.owesMost", "suggestion.compare"].map((k) =>
        h("button.as-suggestion", { type: "button", "data-tour": k === "suggestion.owesMost" ? "assistant-suggestion" : undefined, onclick: () => {
          if (k !== "suggestion.owesMost") ui.assistantNote = SQ.T("assistantOneAnswer");
          SQ.playAnswer();
        } }, t(k, { brand: "Saqia" }))))));
    } else {
      messages.appendChild(h("div.as-user", { dir: "auto" }, q));
      messages.appendChild(AnswerCard(ans, ui.assistantProgress === undefined ? 1 : ui.assistantProgress));
    }
    const input = h("textarea.as-input", { dir: "auto", placeholder: t("chat.placeholder"), "aria-label": t("chat.inputLabel"), "data-tour": "assistant-input" });
    const composer = h("form.as-composer", { onsubmit: (e) => {
      e.preventDefault();
      ui.assistantNote = SQ.T("assistantOneAnswer");
      SQ.playAnswer();
    } }, ui.assistantNote ? SQ.Notice({}, ui.assistantNote) : null, h("div.as-inputRow", input, SQ.Button({ variant: "primary", attrs: { type: "submit" } }, t("chat.ask"))));
    return SQ.Page({ title: t("title"), subtitle: t("subtitle"), actions: SQ.Button({ variant: "secondary", onClick: () => {
      ui.assistantOpen = false;
      ui.assistantNote = null;
      SQ.render();
    } }, t("newConversation")) },
      h("div", { style: { marginBlockEnd: "16px" } }, SQ.Notice({ tone: "accent", glyph: "●", attrs: { "data-tour": "assistant-recorded" } }, h("span.demo-tag", SQ.T("demoTag")), " ", SQ.T("assistantRecorded", { model: ans.model }))),
      h("div.as-layout", h("div.as-side", sideFiles, sideConvs), h("section.as-chat", { "aria-label": t("chat.label") }, messages, composer)));
  };

  /* ---------------------------------------------------------------- Cash */
  function BalanceChart(days, buffer, gap, currency) {
    const t = SQ.t("cash");
    const F = SQ.fmt();
    const W = 760, H = 260, PAD = { l: 64, r: 12, t: 16, b: 28 };
    const n = days.length;
    const rawLo = Math.min(buffer, ...days.map((d) => Number(d.bad_case)));
    const rawHi = Math.max(buffer, ...days.map((d) => Number(d.good_case)));
    const rough = (rawHi - rawLo || 1) / 4;
    const mag = Math.pow(10, Math.floor(Math.log10(rough)));
    const step = [1, 2, 5, 10].map((m) => m * mag).find((v) => v >= rough) || 10 * mag;
    const lo = Math.floor(rawLo / step) * step;
    const hi = Math.ceil(rawHi / step) * step;
    const span = hi - lo || 1;
    const x = (i) => PAD.l + (i / Math.max(1, n - 1)) * (W - PAD.l - PAD.r);
    const y = (v) => PAD.t + (1 - (v - lo) / span) * (H - PAD.t - PAD.b);
    const path = (k) => days.map((d, i) => (i ? "L" : "M") + x(i).toFixed(1) + "," + y(Number(d[k])).toFixed(1)).join("");
    const band = days.map((d, i) => (i ? "L" : "M") + x(i).toFixed(1) + "," + y(Number(d.good_case)).toFixed(1)).join("") + days.slice().reverse().map((d, i) => "L" + x(n - 1 - i).toFixed(1) + "," + y(Number(d.bad_case)).toFixed(1)).join("") + "Z";
    const gi = gap ? days.findIndex((d) => d.date === gap) : -1;
    const short = (v) => F.number(v, { notation: "compact", maximumFractionDigits: Math.abs(v) >= 1e6 ? 1 : 0 });
    const kids = [];
    for (let k = 0; k <= Math.round(span / step); k++) {
      const v = lo + step * k;
      kids.push(svg("line", { class: "cs-grid", x1: PAD.l, x2: W - PAD.r, y1: y(v), y2: y(v) }), svg("text", { class: "cs-axis", x: PAD.l - 8, y: y(v) + 4, "text-anchor": "end" }, [short(v)]));
    }
    [0, Math.floor((n - 1) / 2), n - 1].forEach((i) => kids.push(svg("text", { class: "cs-axis", x: x(i), y: H - 8, "text-anchor": i === 0 ? "start" : i === n - 1 ? "end" : "middle" }, [F.date(days[i].date)])));
    kids.push(svg("path", { class: "cs-band", d: band }), svg("line", { class: "cs-buffer", x1: PAD.l, x2: W - PAD.r, y1: y(buffer), y2: y(buffer) }), svg("path", { class: "cs-bad", d: path("bad_case") }), svg("path", { class: "cs-line", d: path("expected") }));
    if (gi >= 0) {
      const atEnd = x(gi) > W * 0.6;
      kids.push(svg("g", {}, [svg("line", { class: "cs-gap", x1: x(gi), x2: x(gi), y1: PAD.t, y2: H - PAD.b }), svg("text", { class: "cs-axis", x: atEnd ? x(gi) - 4 : x(gi) + 4, y: PAD.t + 10, "text-anchor": atEnd ? "end" : "start", style: "fill: var(--err); font-weight: 600" }, [t("chart.gap", { date: F.date(days[gi].date) })])]));
    }
    const chart = svg("svg", { class: "cs-chart", viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": gap ? t("chart.labelGap", { currency, count: n, date: F.date(gap, "long") }) : t("chart.label", { currency, count: n }) }, kids);
    const sw = (cls, label) => h("span", h("i.cs-swatch" + (cls ? "." + cls : "")), label);
    return h("div.cs-chartWrap", { "data-chart": "", "data-tour": "cash-chart" }, chart, h("div.cs-key", { "aria-hidden": "true" }, sw("", t("legend.expected")), sw("cs-swatchBad", t("legend.bad")), sw("cs-swatchBand", t("legend.range")), sw("cs-swatchBuffer", t("legend.buffer"))));
  }
  SQ.screens.cash = () => {
    const t = SQ.t("cash");
    const te = SQ.t("evidence");
    const F = SQ.fmt();
    const C = D().cash;
    const bal = S().cashBalance;
    const p = C.plans[bal];
    const gap = p.bad_case_gap || p.likely_gap;
    const headline = h("div.cs-headline", { "data-tour": "cash-headline" },
      gap ? SQ.Badge({ tone: "err", glyph: "!" }, t("gap.badge", { date: F.date(gap) })) : SQ.Badge({ tone: "ok", glyph: "✓" }, t("gap.none", { count: p.horizon_days })),
      gap ? [h("span.cs-big", F.money(p.shortfall, p.currency)), h("span.cs-muted", t("headline.short") + " " + (p.likely_gap ? t("headline.likelyGap", { date: F.date(p.likely_gap) }) : t("headline.likelyNone")) + (p.bad_case_gap ? " " + t("headline.badGap", { date: F.date(p.bad_case_gap) }) : ""))]
        : h("span.cs-muted", t("headline.safe", { buffer: F.money(p.buffer, p.currency), lowest: F.money(p.lowest.bad_case, p.currency), date: F.date(p.lowest.date) })));
    const chase = p.chase.length ? SQ.Section({ title: t("section.chase") }, SQ.Card({ attrs: { "data-tour": "cash-chase" } }, h("p.cs-muted", t("chase.body", { covered: F.money(p.covered, p.currency), shortfall: F.money(p.shortfall, p.currency) })),
      h("div.cs-tableWrap", h("table.cs-table", h("thead", h("tr", h("th", t("chase.customer")), h("th", t("chase.invoice")), h("th", t("chase.expected")), h("th", t("chase.neededBy")), h("th.cs-num", t("chase.pLate")), h("th.cs-num", t("chase.atStake")))),
        h("tbody", p.chase.map((c) => h("tr", h("td", h("a", { href: "#/customers/" + c.customer_id }, h("bdi", c.customer_name))), h("td", h("bdi", c.invoice_number)), h("td", F.date(c.expected_pay_date)), h("td", F.date(c.needed_by)), h("td.cs-num", F.percent(c.p_late)), h("td.cs-num", F.money(c.at_stake, p.currency))))))))) : null;
    const pos = C.position.position;
    const scenarios = SQ.Segmented({ label: SQ.T("cashScenarioLabel"), value: bal, onChange: (v) => {
      S().cashBalance = v;
      SQ.render({ keepScroll: true });
    }, options: ["30000", "50000", "80000"].map((b) => ({ value: b, label: F.money(b, "GBP") })) });
    const ro = (label, value, hint) => SQ.Field(label, h("input.ui-input", { value, readonly: true }), { hint });
    return SQ.Page({ title: t("title"), subtitle: t("subtitle") },
      SQ.Section({ title: t("section.next", { count: p.horizon_days }) }, SQ.Card(null, headline, BalanceChart(p.days, Number(p.buffer), gap, p.currency),
        h("div", { style: { marginBlockStart: "8px" } }, SQ.EvidenceBlock(p.evidence, { help: true })),
        SQ.sv.list(p.notes, p.notes_msgs).map((n) => SQ.Notice({}, h("span", { dir: "auto" }, n))))),
      chase,
      SQ.Section({ title: t("section.position") }, SQ.Card({ attrs: { "data-tour": "cash-position" } }, h("div.ui-formStack",
        h("div.ui-field", h("span.ui-fieldLabel", t("position.balance")), scenarios, h("span.ui-fieldHint", h("span.demo-tag", SQ.T("demoTag")), " ", SQ.T("cashScenarioHint"))),
        h("div.cs-formRow", ro(te("cash.asOf"), F.date(pos.as_of, { year: true })), ro(t("position.currency"), pos.currency), ro(t("position.buffer"), F.money(pos.buffer, pos.currency), t("position.bufferHint")))))),
      SQ.Section({ title: t("section.payments") }, SQ.Card({ attrs: { "data-tour": "cash-payments" } }, h("p.cs-muted", t("payments.intro")),
        h("div.cs-tableWrap", h("table.cs-table", h("thead", h("tr", h("th", t("payments.payment")), h("th", t("payments.nextDate")), h("th", t("payments.repeats")), h("th.cs-num", t("payments.amount")))),
          h("tbody", C.outflows.items.map((o) => h("tr", h("td", { dir: "auto" }, o.label), h("td", F.date(o.due_date)), h("td", t("repeat." + o.repeat)), h("td.cs-num", F.money(o.amount, o.currency))))))),
        h("p.ui-small.ui-muted", SQ.T("examplePayments")))));
  };

  /* ---------------------------------------------------------------- Cheques */
  SQ.screens.cheques = () => {
    const t = SQ.t("cheques");
    const cq = D().cheques_due;
    return SQ.Page({ title: t("page.title"), subtitle: t("page.subtitle") },
      h("div.ui-stack", { style: { marginBlockEnd: "24px" } },
        SQ.Notice({ glyph: "◷" }, h("strong", t("explain.held.title")), h("p", t("explain.held.body", { brand: "Saqia" }))),
        SQ.Notice({ tone: "err", glyph: "!" }, h("strong", t("explain.bounced.title")), h("p", t("explain.bounced.body")))),
      SQ.Section({}, SQ.Card(null, SQ.Empty({ title: t("empty.due.title"), body: SQ.sv(cq.text_en, cq.text_msg) }))));
  };

  /* ---------------------------------------------------------------- Activity */
  SQ.screens.activity = () => {
    const t = SQ.t("activity");
    const F = SQ.fmt();
    const rows = S().actions.slice().sort((a, b) => (b.payload.priority || 0) - (a.payload.priority || 0));
    return SQ.Page({ title: t("title"), subtitle: t("subtitle", { brand: "Saqia" }) },
      SQ.Section({}, SQ.List(t("listLabel"), rows.map((a) => {
        const st = a.status === "approved" && a.not_before ? { tone: "accent", glyph: "◷", label: SQ.t("actionCard")("status.scheduled", { when: F.dateTime(a.not_before, tz()) }) } : SQ.actionStatus(a.status);
        const detail = a.status === "rejected" ? a.reason : null;
        return SQ.Row({ href: "/runs/" + a.run_id, attrs: { "data-tour": "activity-" + a.customer_name },
          title: h("span.ui-inline", h("span", { dir: "auto" }, a.customer_name), SQ.Badge({ tone: st.tone, glyph: st.glyph, title: st.hint }, st.label)),
          sub: [a.payload.stage_label + " · " + t("channel.email") + " · " + F.dateTime((a.receipt && a.receipt.at) || a.approved_at || a.payload.planned_send_at, tz()), detail ? h("span", { style: { display: "block" }, dir: "auto" }, detail) : null],
          trail: F.money(a.payload.total_due, a.payload.currency) });
      }))));
  };

  /* ---------------------------------------------------------------- Results */
  // The product labels these buckets in English in every language (lib/api.ts BUCKET_LABEL).
  const BUCKET_LABEL = { "1_30": "1–30 days", "31_60": "31–60 days", "61_90": "61–90 days", "90_plus": "Over 90 days" };
  function hbars(buckets, currency) {
    const t = SQ.t("charts");
    const F = SQ.fmt();
    const max = Math.max(1, ...buckets.map((b) => Number(b.amount)));
    return h("div.ch-hbars", { role: "list" }, buckets.map((b) => h("div.ch-hbarRow", { role: "listitem" },
      h("span.ch-hbarLabel", BUCKET_LABEL[b.bucket] || b.bucket),
      h("span.ch-hbarTrack", { "aria-hidden": "true" }, h("span.ch-hbarFill", { style: { width: Math.max(1, (Number(b.amount) / max) * 100) + "%" } })),
      h("span.ch-hbarValue", F.money(b.amount, currency, { cents: false }), h("span.ch-hbarSub", " · " + t("aging.invoices", { count: b.count }))))));
  }
  function weeksChart(weeks, currency) {
    const t = SQ.t("charts");
    const F = SQ.fmt();
    const W = 720, H = 240, padL = 64, padR = 12, padT = 16, padB = 34;
    const rawMax = Math.max(0, ...weeks.map((w) => Number(w.p90)));
    const p = Math.pow(10, Math.floor(Math.log10(rawMax || 1)));
    const nmax = rawMax / p <= 1 ? p : rawMax / p <= 2 ? 2 * p : rawMax / p <= 2.5 ? 2.5 * p : rawMax / p <= 5 ? 5 * p : 10 * p;
    const iw = W - padL - padR, ih = H - padT - padB;
    const band = iw / Math.max(1, weeks.length);
    const bw = Math.min(28, band * 0.5);
    const y = (v) => padT + ih - (Number(v) / nmax) * ih;
    const kids = [];
    for (let k = 0; k <= 4; k++) {
      const v = (nmax / 4) * k;
      kids.push(svg("line", { class: "ch-grid", x1: padL, x2: W - padR, y1: y(v), y2: y(v) }), svg("text", { class: "ch-tick", x: padL - 8, y: y(v) + 4, "text-anchor": "end" }, [F.number(v, { notation: "compact", maximumFractionDigits: 0 })]));
    }
    weeks.forEach((w, i) => {
      const cx = padL + band * i + band / 2;
      kids.push(svg("rect", { class: "ch-range", x: cx - bw / 2, y: y(w.p90), width: bw, height: Math.max(2, y(w.p10) - y(w.p90)), rx: 4 }, [svg("title", {}, [t("cash.markLabel", { week: F.date(w.week_start), expected: F.money(w.expected, currency, { cents: false }), low: F.money(w.p10, currency, { cents: false }), high: F.money(w.p90, currency, { cents: false }) })])]));
      kids.push(svg("line", { class: "ch-expected", x1: cx - bw / 2 - 3, x2: cx + bw / 2 + 3, y1: y(w.expected), y2: y(w.expected) }));
      kids.push(svg("text", { class: "ch-tick", x: cx, y: H - 12, "text-anchor": "middle" }, [F.date(w.week_start)]));
    });
    return h("figure.ch-figure", { "data-chart": "" }, svg("svg", { class: "ch-svg", viewBox: "0 0 " + W + " " + H, role: "img", "aria-label": t("cash.title") }, kids),
      h("div.ch-legend", h("span", h("i.ch-swRange"), t("cash.legendExpected"))));
  }
  SQ.screens.results = () => {
    const t = SQ.t("results");
    const te = SQ.t("evidence");
    const rt = SQ.t("riskPanels");
    const F = SQ.fmt();
    const ui = S().ui;
    const s = D().outcomes[ui.resultsPeriod];
    const sent = S().sentIds.length;
    const cash = D().cash_forecast;
    const risk = D().risk_summary;
    const k = risk.concentration;
    const e = risk.expected_loss;
    const q = D().model_quality;
    const buckets = s.overdue_buckets.filter((b) => b.bucket !== "current");
    return SQ.Page({ title: t("title"), subtitle: t("subtitle", { brand: "Saqia" }), actions: SQ.Segmented({ label: t("period"), value: ui.resultsPeriod, onChange: (v) => {
      ui.resultsPeriod = v;
      SQ.render({ keepScroll: true });
    }, options: [{ value: "30d", label: t("period30") }, { value: "90d", label: t("period90") }] }) },
      SQ.Section({}, SQ.Card({ attrs: { "data-tour": "results-kpis" } }, h("div.ui-grid3",
        h("div.ui-stack", SQ.Stat({ label: t("dso.label"), value: s.dso !== null ? F.days(s.dso, 0) : t("noValue"), sub: t("dso.sub") }), SQ.EvidenceBlock(s.evidence && s.evidence.dso, { label: te("how.summaryFor", { what: t("dso.label") }) })),
        h("div.ui-stack", sent
          ? [SQ.Stat({ label: t("paid.label"), value: F.money(s.collected_after_contact.amount, s.currency, { cents: false }), sub: t("paid.subNone") }), SQ.EvidenceBlock(s.evidence && s.evidence.collected_after_contact, { label: te("how.summaryFor", { what: t("paid.label") }) })]
          : SQ.Stat({ label: t("paid.label"), value: t("noValue"), sub: t("paid.subNoReminders") })),
        SQ.Stat({ label: t("sent.label"), value: F.number(sent), sub: ui.resultsPeriod === "30d" ? t("sent.sub30") : t("sent.sub90"), attrs: { "data-tour": "results-sent" } })))),
      SQ.Section({ title: t("aging.title"), footer: t("aging.footer", { amount: F.money(s.receivables, s.currency) }) }, SQ.Card(null, hbars(buckets, s.currency), h("div", { style: { marginBlockStart: "12px" } }, SQ.EvidenceBlock(s.evidence && s.evidence.overdue_buckets)))),
      SQ.Section({ title: t("cash.title"), footer: t("cash.footer") }, SQ.Card(null, h("div.ui-stack", weeksChart(cash.weeks, cash.currency), h("p.rk-fine", t("cash.storedNone")), SQ.EvidenceBlock(cash.evidence, { help: true })))),
      SQ.Section({ title: t("risk.title"), footer: t("risk.footer", { date: F.date(risk.as_of), currency: risk.currency }) }, h("div.ui-stack",
        SQ.Card(null, h("h3.rk-fineStrong", { style: { marginBlockEnd: "12px" } }, t("risk.cashAtRisk")), SQ.CashAtRisk(risk, false)),
        SQ.Card(null, h("h3.rk-fineStrong", { style: { marginBlockEnd: "12px" } }, t("risk.concentration", { count: k.top_n })),
          h("div.rk-stack", SQ.EvidenceLine(k.evidence),
            h("p.rk-statement", SQ.rich(rt("conc.statement", { n: k.top_n, share: SQ.slot("share"), top: F.money(k.top_amount, risk.currency, { cents: false }), total: F.money(k.overdue_total, risk.currency, { cents: false }), customers: k.overdue_customers }), { share: h("strong", F.percent(k.top_share)) })),
            h("ol.rk-ranked", k.customers.map((c) => h("li", h("a.rk-rankName", { href: "#/customers/" + c.customer_id }, h("bdi", c.customer_name)), h("span.rk-rankBar", { "aria-hidden": "true" }, h("span", { style: { width: (c.share / k.customers[0].share) * 100 + "%" } })), h("span.rk-rankVal", rt("conc.rankValue", { amount: F.money(c.overdue_amount, risk.currency, { cents: false }), share: F.percent(c.share) }))))),
            SQ.HowCalculated(k.evidence))),
        SQ.Card(null, h("h3.rk-fineStrong", { style: { marginBlockEnd: "12px" } }, t("risk.expectedLoss")),
          h("div.rk-stack", SQ.EvidenceLine(e.evidence), h("div.ui-grid3",
            SQ.Stat({ label: rt("loss.over90"), value: F.money(e.over_90_amount, risk.currency, { cents: false }), sub: rt("loss.over90Sub", { count: e.over_90_invoices }) }),
            SQ.Stat({ label: rt("loss.haircut"), value: F.percent(Number(e.haircut)), sub: rt("loss.haircutSub") }),
            SQ.Stat({ label: rt("loss.expected"), value: F.money(e.expected_loss, risk.currency, { cents: false }), sub: rt("loss.expectedSub") })), SQ.HowCalculated(e.evidence))))),
      SQ.Section({ title: t("quality.title") }, SQ.Card(null, h("div.ui-stack", { "data-tour": "model-quality" },
        h("p", { style: { fontSize: "var(--text-headline)", fontWeight: "600" } }, SQ.t("qualityNote")("notEnoughHistory")),
        h("p.ui-muted", SQ.rich(t("quality.inUse", { verdict: SQ.slot("verdict"), count: q.n_invoices, date: F.date(q.created_at) }), { verdict: h("strong", SQ.VERDICT(q.verdict)) })),
        h("p.ui-small.ui-muted", t("quality.rule", { brand: "Saqia" })), SQ.EvidenceBlock(q.evidence)))));
  };

  /* ---------------------------------------------------------------- Settings */
  const SECTIONS = ["company", "language", "notifications", "policy", "channels", "payments", "connections", "team", "plan", "api-keys", "audit"];
  SQ.screens.settings = () => {
    const t = SQ.t("settings");
    const F = SQ.fmt();
    const cur = SECTIONS.indexOf(SQ.route().params.get("section")) >= 0 ? SQ.route().params.get("section") : S().ui.settingsSection;
    const go = (k) => SQ.go("/settings?section=" + k);
    const navSel = h("select.ui-input", { onchange: (e) => go(e.target.value) }, SECTIONS.map((x) => h("option", { value: x, selected: x === cur ? true : undefined }, t("section." + x))));
    let content;
    const admin = SQ.can("org:admin");
    if (cur === "team") {
      content = [SQ.Section({ title: t("team.members"), level: 3 }, !admin ? SQ.Notice({ tone: "warn" }, t("team.forbidden"))
        : SQ.List(t("team.members"), D().roles.members.map((m) => SQ.Row({ attrs: { "data-tour": "member-" + m.role }, title: [h("bdi", m.name), m.user_id === SQ.me().user.id ? h("span.ui-muted", " " + t("team.you")) : null], sub: h("span", h("span.ltr", m.email)), trail: SQ.Badge({}, SQ.roleLabel(m.role)) })))),
      SQ.Section({ title: t("team.roles"), level: 3 }, SQ.List(null, ["owner", "admin", "approver", "viewer"].map((r) => SQ.Row({ attrs: { "data-tour": "role-" + r }, title: SQ.roleLabel(r), sub: SQ.t("labels")("role." + r + ".description") }))))];
    } else if (cur === "api-keys") {
      content = !admin ? SQ.Notice({ tone: "warn" }, t("apiKeys.forbidden")) : [h("p.ui-muted", { style: { marginBottom: "16px" }, "data-tour": "apikeys-explain" }, t("apiKeys.explain")),
        SQ.Section({ level: 3 }, SQ.Card(null, SQ.Empty({ title: t("apiKeys.empty") }))),
        SQ.Card(null, h("div.se-inlineForm", SQ.Field(t("apiKeys.name"), h("input.ui-input", { placeholder: t("apiKeys.namePlaceholder") })), SQ.Button({ variant: "primary", onClick: () => SQ.toast(SQ.T("notInDemo", { what: SQ.T("whatKey") })) }, t("apiKeys.create"))))];
    } else if (cur === "connections") {
      const c = D().connections.connections[0];
      content = [SQ.Section({ title: t("connections.title"), level: 3 }, SQ.List(t("section.connections"), SQ.Row({ title: h("span.ui-inline", h("bdi", c.name), SQ.Badge({ tone: "ok", glyph: "✓" }, t("connections.status.active"))), sub: t("connections.uploadAt", { when: F.dateTime(c.last_sync_at, tz()) }) + " · " + c.last_sync_status }))),
        SQ.Section({ title: t("connections.upload.title"), level: 3, footer: t("connections.upload.footer") }, SQ.Card(null, SQ.Upload()))];
    } else {
      content = SQ.Card(null, SQ.Empty({ title: SQ.T("sectionNotInDemo"), body: SQ.T("sectionNotInDemoBody") }));
    }
    return SQ.Page({ title: t("title") },
      h("div.se-layout", h("nav.se-nav", { "aria-label": t("nav.aria") }, h("label.se-navSelect", h("span.srOnly", t("nav.select")), navSel),
        h("ul.se-navList", SECTIONS.map((x) => h("li", h("a.se-navItem", { href: "#/settings?section=" + x, "aria-current": x === cur ? "page" : undefined, "data-tour": "settings-" + x }, t("section." + x)))))),
        h("div.se-content", h("h2.se-sectionTitle", t("section." + cur)), content)));
  };

  /* ---------------------------------------------------------------- Upload (LedgerSetup.tsx) */
  const SAMPLES = {
    csv: { name: "online_retail_ii_last20days_shifted.csv", size: 243379, kind: "invoices", preview: () => D().import.ledger_preview, result: () => D().import.ledger_result },
    scan: { name: "example-aging-scan.jpg", size: 381628, kind: "aging", preview: () => D().import.scan_preview, result: () => D().import.scan_result },
  };
  SQ.pickSample = (key) => {
    const ui = S().ui;
    Object.assign(ui, { importItem: key, importState: "reading", importAck: false, importChecked: false, importResult: null });
    SQ.render({ keepScroll: true });
    setTimeout(() => {
      if (S().ui.importItem !== key) return;
      S().ui.importState = "ready";
      SQ.render({ keepScroll: true });
    }, SQ.tourFast || SQ.reducedMotion() ? 0 : key === "scan" ? 1600 : 700);
  };
  SQ.doImport = () => {
    const ui = S().ui;
    ui.importResult = SAMPLES[ui.importItem].result();
    ui.importState = "done";
    SQ.render({ keepScroll: true });
  };
  SQ.Upload = () => {
    const t = SQ.t("ledgerSetup");
    const F = SQ.fmt();
    const ui = S().ui;
    const canImport = SQ.can("ledger:write");
    const picker = h("div.st-drop", { "data-tour": "import-samples" },
      h("div.st-dropLabel", h("strong", ui.importItem ? t("drop.chosen", { count: 1 }) : t("drop.choose")), h("span", t("drop.formats"))),
      h("div.demo-samples", h("span.demo-tag", SQ.T("demoTag")), " ", h("span.ui-small", SQ.T("samplesIntro")),
        h("div.ui-inline", { style: { marginBlockStart: "8px" } },
          SQ.Button({ variant: "secondary", disabled: !canImport, onClick: () => SQ.pickSample("csv"), attrs: { "data-tour": "sample-csv" } }, SQ.T("sampleCsv")),
          SQ.Button({ variant: "secondary", disabled: !canImport, onClick: () => SQ.pickSample("scan"), attrs: { "data-tour": "sample-scan" } }, SQ.T("sampleScan")))));
    const out = h("div.ui-formStack", h("details.st-help", h("summary", t("help.summary")), h("p", t("help.formats"))), picker, !canImport ? SQ.Notice({ tone: "warn" }, t("upload.noRole")) : null);
    if (!ui.importItem) return out;
    const sm = SAMPLES[ui.importItem];
    const pv = sm.preview();
    const doc = pv.document;
    const kindSeg = h("div.ui-field", h("span.ui-fieldLabel", t("kind.question")), SQ.Segmented({ label: t("kind.label"), value: sm.kind, disabled: true, onChange: () => {}, options: ["invoices", "aging", "payments", "customers"].map((k) => ({ value: k, label: t("kind." + k) })) }), h("span.ui-fieldHint", t("kindHelp." + sm.kind)));
    const card = h("section.ui-formStack", { "data-tour": "import-file", "data-state": ui.importState }, kindSeg, h("p.ui-fieldHint", { dir: "auto" }, sm.name + " · " + t("file.size", { size: F.number(sm.size / 1024, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) })));
    if (ui.importItem === "scan") card.appendChild(h("figure.demo-scan", h("img", { src: "assets/example-aging-scan.jpg", alt: SQ.T("scanAlt"), width: "1240", height: "877", loading: "lazy" }), h("figcaption.ui-small.ui-muted", SQ.T("scanCaption"))));
    if (ui.importState === "reading") {
      card.appendChild(h("p.st-reading", SQ.Spinner(), " " + (ui.importItem === "scan" ? t("read.scan") : t("read.file"))));
      out.appendChild(card);
      return out;
    }
    if (ui.importState === "done") {
      const r = ui.importResult;
      const a = r.applied;
      const parts = [a.invoices_created ? t("result.invoicesAdded", { count: a.invoices_created }) : null, a.customers_created ? t("result.customersAdded", { count: a.customers_created }) : null].filter(Boolean);
      card.appendChild(h("div.ui-stack", { "data-tour": "import-result" }, SQ.Notice({ tone: r.issues && r.issues.length ? "warn" : "ok" }, h("strong", t("result.readSplit", { rows: r.rows, what: F.list(parts) })), r.issues && r.issues.length ? h("span", " " + t("result.toCheck", { count: r.issues.length })) : null),
        h("ul.st-issues", SQ.sv.list(r.issues, r.issues_msgs).map((x) => h("li", { dir: "auto" }, x))),
        SQ.Notice({ tone: "accent", glyph: "●" }, h("span.demo-tag", SQ.T("demoTag")), " ", ui.importItem === "scan" ? SQ.T("importScanDone") : SQ.T("importCsvDone"))));
      out.appendChild(card);
      return out;
    }
    if (doc) {
      const source = t.has("source." + doc.source) ? t("source." + doc.source) : doc.source;
      card.appendChild(h("div.ui-stack", { "data-tour": "import-document" }, SQ.Notice({ tone: doc.ocr ? "warn" : "ok" }, h("strong", t("doc.plain", { source })), " " + SQ.sv.list(pv.notes, pv.notes_msgs).join(" ")),
        doc.ocr ? h("label.st-checkRow", h("input", { type: "checkbox", checked: ui.importChecked, "data-tour": "ocr-checked", onchange: (e) => {
          ui.importChecked = e.target.checked;
          SQ.render({ keepScroll: true });
        } }), h("span", t("doc.checked"))) : null,
        doc.text ? h("details.st-help", { open: true }, h("summary", SQ.T("ocrText")), h("pre.demo-ocr", { dir: "ltr" }, doc.text.trim())) : null));
    }
    const r = pv.result;
    const ck = pv.checks || {};
    const lines = [];
    if (ck.currency) lines.push(["currency", t("check.currency", { file: F.list(ck.currency.file), org: ck.currency.org, count: ck.currency.file.length })]);
    if (ck.numeric_names) lines.push(["numeric_names", t("check.numericNames", { example: ck.numeric_names.example })]);
    if (ck.no_contact) lines.push(["no_contact", t("check.noContact", { count: ck.no_contact.customers })]);
    const blocking = ["old_data", "numeric_names", "currency", "will_close", "future_dates"].filter((k) => ck[k]).length > 0;
    const CHECK_CODES = { "import.old_data": 1, "import.numeric_names": 1, "import.no_contact_column": 1, "import.will_close": 1 };
    const issues = (pv.issues || []).map((x, i) => [x, pv.issues_msgs && pv.issues_msgs[i]]).filter(([, m]) => !(m && CHECK_CODES[m.code]));
    const what = [t("would.invoices", { count: r.invoices }), t("would.forCustomers", { count: r.customers })].join(" ");
    card.appendChild(h("div.ui-stack", { "data-tour": "import-preview" },
      SQ.Notice({ tone: blocking ? "warn" : "ok" }, h("strong", t("would.ready", { what, rows: pv.rows })), r.owed.map((o) => h("span", " " + t("would.owed", { amount: F.money(o.amount_due, o.currency, { cents: true }), count: o.open_invoices }))), h("span", " " + t("would.nothingYet"))),
      lines.length ? h("div.ui-stack", { "data-tour": "import-checks" }, SQ.Notice({ tone: "warn" }, h("strong", t(blocking ? "check.title" : "check.titleSoft")), h("ul.st-issues", lines.map((l) => h("li", { "data-check": l[0], dir: "auto" }, l[1])))),
        blocking ? h("label.st-checkRow", h("input", { type: "checkbox", checked: ui.importAck, "data-tour": "import-ack", onchange: (e) => {
          ui.importAck = e.target.checked;
          SQ.render({ keepScroll: true });
        } }), h("span", t("check.ack"))) : null) : null,
      issues.length ? h("ul.st-issues", issues.map(([x, m]) => h("li", { dir: "auto" }, SQ.sv(x, m)))) : null,
      h("div.st-columnsHeader", h("h3", t("columns.title"))), h("p.ui-fieldHint", t("columns.hint")),
      h("ul.st-columns", { "data-tour": "import-columns" }, pv.columns.map((c) => h("li.st-column", h("div.st-columnName", h("strong", { dir: "auto" }, c.name || t("columns.unnamed", { n: c.index + 1 })), h("span.st-samples", { dir: "auto" }, c.samples.length ? c.samples.join(" · ") : t("columns.noValues"))),
        h("div.st-columnPick", h("select.ui-input", { "aria-label": t("columns.readAs", { column: c.name || String(c.index + 1) }), disabled: true, title: SQ.T("columnsLocked") },
          h("option", { value: "" }, c.field ? SQ.sv.label(c.field, (pv.fields.find((f) => f.key === c.field) || {}).label) : t("columns.notUsed")))))))));
    const needs = (doc && doc.ocr && !ui.importChecked) || (blocking && !ui.importAck);
    card.appendChild(SQ.Button({ variant: "primary", disabled: needs || !canImport, onClick: SQ.doImport, attrs: { "data-tour": "import-button" } }, t("import.one")));
    out.appendChild(card);
    return out;
  };
})();
