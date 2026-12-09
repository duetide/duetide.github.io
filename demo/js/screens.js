/* Duetide interactive demo: Today, Runs, the run review (ActionCard, edit and skip sheets),
 * Customers and a customer's page. Each follows the real page in frontend/src/app/(app). */
(function () {
  "use strict";
  const SQ = window.SQ;
  const h = SQ.h;
  const D = () => SQ.data;
  const S = () => SQ.S;
  const tz = () => SQ.tz();

  /* ---------------------------------------------------------------- run, derived from the actions */
  SQ.runView = () => {
    const run = SQ.clone(D().run);
    const acts = S().actions;
    const count = (st) => acts.filter((a) => a.status === st).length;
    const waiting = count("awaiting_approval");
    const sent = count("sent");
    const approved = count("approved");
    const rejected = count("rejected");
    // As the API does: a run moves to "sending" once a draft is approved; "completed" when none is left.
    run.status = waiting === 0 && approved === 0 ? "completed" : approved > 0 || sent > 0 ? "sending" : "awaiting_approval";
    if (waiting > 0 && approved === 0 && sent > 0) run.status = "sending";
    Object.assign(run.summary, { sent, approved, rejected, awaiting_approval: waiting, skipped: S().skipped.length, skipped_customers: S().skipped });
    if (run.status === "completed") {
      run.finished_at = run.finished_at || new Date(SQ.nowMs()).toISOString();
      const send = run.steps.find((s) => s.name === "send");
      if (!send) run.steps = run.steps.concat([{ name: "send", status: "done", finished_at: run.finished_at, note: null }]);
    }
    return run;
  };

  /* ---------------------------------------------------------------- shared bits */
  SQ.QualityNote = (q) => {
    const tq = SQ.t("qualityNote");
    const warn = !q || q.verdict !== "model";
    const text = !q || q.verdict === "not_enough_history" ? tq("notEnoughHistory") : q.verdict === "naive_last" ? tq("notBetterThanLast") : tq("notBetterThanDue");
    return h("p.col-quality", h("span.col-qualityGlyph", { "data-tone": warn ? "warn" : "ok", "aria-hidden": "true" }, warn ? "i" : "✓"), h("span", text));
  };
  SQ.CashAtRisk = (summary, compact) => {
    const t = SQ.t("riskPanels");
    const F = SQ.fmt();
    const car = summary.cash_at_risk;
    const cur = summary.currency || "AED";
    const ev = SQ.asEvidence(car.evidence) || SQ.asEvidence(summary.evidence);
    const stale = car.not_expected;
    return h("div.rk-stack", { "data-tour": "cash-at-risk" },
      ev ? SQ.EvidenceLine(ev) : null,
      h("p.rk-statement", Number(car.p90) > 0 ? t("car.statement", { amount: F.money(car.p10, cur, { cents: true }) }) : t("car.nothingExpected"),
        stale && stale.invoices > 0 ? " " + t("car.notExpected", { count: stale.invoices, amount: F.money(stale.amount, cur, { cents: true }) }) : null),
      compact
        ? h("dl.rk-pair", h("div", h("dt.rk-fine", t("car.expectedShort")), h("dd.rk-figure", F.money(car.expected, cur, { cents: false }))), h("div", h("dt.rk-fine", t("car.badMonthShort")), h("dd.rk-figure", F.money(car.p10, cur, { cents: false }))))
        : h("div.ui-grid3", SQ.Stat({ label: t("car.expected"), value: F.money(car.expected, cur, { cents: false }), sub: car.from && car.to ? F.dateRange(car.from, car.to) : null }), SQ.Stat({ label: t("car.badMonth"), value: F.money(car.p10, cur, { cents: false }), sub: t("car.badMonthSub") }), SQ.Stat({ label: t("car.goodMonth"), value: F.money(car.p90, cur, { cents: false }), sub: t("car.goodMonthSub") })),
      ev ? SQ.HowCalculated(ev) : null);
  };
  SQ.replyDetail = (rp) => {
    const t = SQ.t("riskPanels");
    const F = SQ.fmt();
    const p = rp.payload || {};
    if (rp.kind === "promise") {
      const date = F.date(p.promised_date, { weekday: true });
      return p.amount ? t("reply.promise", { date, amount: F.money(p.amount, p.currency) }) : t("reply.promiseFull", { date });
    }
    if (rp.kind === "paid") return t("reply.paid");
    if (rp.kind === "dispute") return t("reply.dispute", { reason: p.reason || t("reply.noReason") });
    return t("reply.callback");
  };
  SQ.ReplyCard = (rp, { showCustomer = true, onResolve } = {}) => {
    const t = SQ.t("riskPanels");
    const F = SQ.fmt();
    const k = SQ.replyKind(rp.kind);
    const inv = (rp.invoice_numbers || []).filter(Boolean);
    return h("article.rk-reply", { "data-card": "", "data-status": rp.status, "data-tour": "reply-card" },
      h("header.rk-replyHead", h("div.rk-replyWho", SQ.Badge({ tone: k.tone, glyph: k.glyph }, k.label), showCustomer ? h("a.rk-replyName", { href: "#/customers/" + rp.customer_id }, h("bdi", rp.customer_name)) : null), h("span.rk-fine", F.dateTime(rp.created_at, tz()))),
      h("p", { dir: "auto" }, SQ.replyDetail(rp)),
      inv.length ? h("p.rk-fine", SQ.rich(t("reply.invoices", { count: inv.length, list: SQ.slot("list") }), { list: h("bdi", inv.join(", ")) })) : null,
      rp.payload && rp.payload.note ? h("blockquote.rk-note", { dir: "auto" }, rp.payload.note) : null,
      h("footer.rk-replyFoot",
        rp.status === "handled"
          ? h("span.rk-fine", SQ.Badge({ tone: "ok", glyph: "✓" }, t("reply.handled")), " " + (rp.handled_at ? F.dateTime(rp.handled_at, tz()) : ""))
          : onResolve && SQ.can("ledger:write")
            ? SQ.Button({ onClick: () => onResolve(rp), attrs: { "data-tour": "mark-handled" } }, t("reply.markHandled"))
            : h("span.rk-fine", t("reply.open"))));
  };
  const notReal = (what) => SQ.toast(SQ.T("notInDemo", { what }));

  /* ---------------------------------------------------------------- Today */
  SQ.screens.today = () => {
    const t = SQ.t("today");
    const te = SQ.t("evidence");
    const F = SQ.fmt();
    const me = SQ.me();
    const run = SQ.runView();
    const acts = S().actions;
    const waitingActs = acts.filter((a) => a.status === "awaiting_approval");
    const waiting = waitingActs.length;
    const cash = D().cash_forecast;
    const cur = cash.currency;
    let banner;
    if (waiting > 0) {
      const amount = SQ.sumMoney(waitingActs.map((a) => a.payload.total_due));
      banner = h("div.col-banner", { "data-tour": "today-banner" },
        h("div", h("p.col-bannerTitle", t("waiting.titleOverdue", { count: waiting, amount: F.money(amount, waitingActs[0].payload.currency, { cents: false }) })), h("p.col-bannerSub", t("waiting.body", { when: F.relative(run.finished_at || run.created_at) }))),
        SQ.ButtonLink({ href: "/runs/" + run.id, variant: "primary", large: true }, t("waiting.cta")));
    } else {
      banner = h("div.col-banner.col-bannerQuiet", { "data-tour": "today-banner" },
        h("div", h("p.col-bannerTitle", t("quiet.title")), h("p.col-bannerSub", t("quiet.lastRun", { when: F.relative(run.finished_at || run.created_at) }) + " " + (SQ.can("runs:create") ? t("quiet.canStart") : t("quiet.scheduled")))),
        SQ.can("runs:create") ? SQ.Button({ variant: "primary", large: true, onClick: () => notReal(SQ.T("whatNewRun")) }, t("quiet.start")) : null);
    }
    const n4 = cash.next_4_weeks;
    const cashCard = SQ.Section({ title: t("cash.title") }, SQ.Card(null,
      h("p.col-bigNumber", { "data-tour": "cash-expected" }, F.money(n4.expected, cur, { cents: false })),
      Number(n4.p90) > 0 ? h("p.col-rangeText", t("cash.range", { low: F.money(n4.p10, cur, { cents: false }), high: F.money(n4.p90, cur, { cents: false }) }), h("span", " " + te("forecast.rangeUntested"))) : h("p.col-rangeText", t("cash.noneExpected")),
      SQ.QualityNote(D().model_quality),
      h("div", { style: { marginBlockStart: "8px" } }, SQ.EvidenceBlock(SQ.pickEvidence(n4.evidence, cash.evidence), { help: true })),
      h("p", { style: { marginBlockStart: "12px" } }, h("a", { href: "#/results" }, t("cash.link")))));
    const promises = D().outcomes["30d"].promises_due || [];
    const promiseCard = SQ.Section({ title: t("promises.title") }, promises.length
      ? SQ.List(t("promises.title"), promises.map((p) => SQ.Row({ href: "/customers/" + p.customer_id, title: h("span", { dir: "auto" }, p.customer_name), sub: t("promises.sub", { invoice: p.invoice_number, date: F.date(p.promised_date, { weekday: true }) }), trail: p.amount ? F.money(p.amount, p.currency) : t("promises.full") })))
      : SQ.Card(null, SQ.Empty({ title: t("promises.emptyTitle"), body: t("promises.emptyBody", { brand: "Duetide" }), action: SQ.ButtonLink({ href: "/customers" }, t("promises.openCustomers")) })));
    const open = S().replies.filter((r) => r.status === "open");
    const repliesCard = SQ.Section({ title: t("replies.title"), action: h("a", { href: "#/replies" }, t("replies.openInbox")) }, SQ.Card(null,
      h("div.rk-stack", { "data-tour": "today-replies" },
        h("div.rk-cardHead", h("span.rk-count", F.number(open.length)), h("span.rk-muted", t("replies.countLabel", { count: open.length }))),
        h("p.rk-fine", t("replies.help")),
        open.length ? h("ul.rk-alertList", open.slice(0, 3).map((rp) => h("li", h("a.rk-alertName", { href: "#/customers/" + rp.customer_id }, h("bdi", rp.customer_name)), h("span.rk-fine", t("replies.item", { kind: SQ.replyKind(rp.kind).label, when: F.relative(rp.created_at) }))))) : null,
        SQ.ButtonLink({ href: "/replies" }, open.length ? t("replies.review") : t("replies.seeAll")))));
    const cq = D().cheques_due;
    const arabicCheque = SQ.locale === "ar";
    const chequeCard = SQ.Section({ title: t("cheques.title"), action: h("a", { href: "#/cheques" }, t("cheques.all")) }, SQ.Card(null,
      h("div.rk-stack", h("div.rk-cardHead", h("span.rk-count", F.number(cq.count)), h("span.rk-muted", t("cheques.due", { count: cq.count }))),
        h("p.rk-fine", { style: { whiteSpace: "pre-wrap", color: "var(--label)" }, dir: arabicCheque ? "rtl" : "ltr", lang: arabicCheque ? "ar" : "en" }, cq.text_msg ? SQ.sv(cq.text_en, cq.text_msg) : cq.text_en),
        SQ.ButtonLink({ href: "/cheques" }, cq.count ? t("cheques.open") : t("cheques.record")))));
    const alerts = D().risk_alerts;
    const noHistory = alerts.customers_with_open > 0 && alerts.customers_judged === 0;
    const slowing = alerts.items.filter((a) => a.behaviour_state === "slowing");
    const warnCard = SQ.Section({ title: t("warnings.title"), footer: t("warnings.footer") }, SQ.Card(null, slowing.length ? null
      : noHistory ? SQ.Empty({ title: te("today.noHistoryTitle"), body: te("today.noHistoryBody", { count: alerts.customers_with_open, min: alerts.min_paid_invoices }) })
        : SQ.Empty({ title: t("warnings.emptyTitle"), body: t("warnings.emptyBody") })));
    const rt = SQ.t("riskPanels");
    const reasonText = (item) => (item.kind === "over_limit" ? rt(item.limit_source === "owner" ? "alert.overLimitOwner" : "alert.overLimitRecommended", { open: F.money(item.open, item.currency, { cents: true }), limit: F.money(item.limit, item.currency, { cents: true }) }) : "");
    const creditCard = SQ.Section({ title: t("credit.title") }, SQ.Card(null, alerts.items.length
      ? h("div.rk-stack", { "data-tour": "credit-alerts" }, h("ul.rk-alertList", alerts.items.slice(0, 3).map((a) =>
        h("li", h("span.ui-inline", h("a.rk-alertName", { href: "#/customers/" + a.customer_id }, h("bdi", a.customer_name)), h("span.rk-fine", t("credit.open", { amount: F.money(a.open_amount, a.currency, { cents: false }) }))),
          h("span.rk-fineStrong", rt("alert.pause")), (a.reason_items || []).map((x) => h("span.rk-fine", reasonText(x))))),
        alerts.items.length > 3 ? h("li.rk-fine", t("credit.more", { count: alerts.items.length - 3 })) : null), h("p.rk-fine", rt("alert.note", { brand: "Duetide" })))
      : SQ.Empty({ title: t("credit.emptyTitle"), body: t("credit.emptyBody") })));
    const st = SQ.runStatus(run.status);
    const s = run.summary;
    const lastRun = SQ.Section({ title: t("lastRun.title"), action: h("a", { href: "#/runs" }, t("lastRun.all")) },
      SQ.List(null, SQ.Row({ href: "/runs/" + run.id, title: h("span.ui-inline", F.dateTime(run.created_at, tz()), SQ.Badge({ tone: st.tone, glyph: st.glyph }, st.label)),
        sub: [t("lastRun.drafted", { count: s.drafted }), t("lastRun.sent", { count: s.sent }), t("lastRun.skipped", { count: s.skipped })].join(" · ") })));
    return SQ.Page({ title: t("title"), subtitle: t("subtitle", { name: me.user.name.split(" ")[0] }) },
      banner,
      SQ.DataAgeNotice(D().risk_summary.data_age),
      h("div.ui-grid2", cashCard, promiseCard),
      h("div.rk-cards",
        SQ.Section({ title: t("risk.title"), id: "today-cash-at-risk" }, SQ.Card(null, SQ.CashAtRisk(D().risk_summary, true))),
        repliesCard,
        SQ.Section({ title: t("assistant.title"), action: h("a", { href: "#/assistant" }, t("assistant.open")) }, SQ.Card(null, h("div.rk-stack", h("p.rk-fine", { style: { color: "var(--label)" } }, t("assistant.body")), SQ.ButtonLink({ href: "/assistant" }, t("assistant.cta"))))),
        chequeCard, warnCard, creditCard),
      lastRun,
      h("p.ui-muted.ui-small", t("lastRun.footer", { customers: s.customers, invoices: s.invoices })));
  };

  /* ---------------------------------------------------------------- Runs */
  SQ.screens.runs = () => {
    const t = SQ.t("runs");
    const F = SQ.fmt();
    const r = SQ.runView();
    const st = SQ.runStatus(r.status);
    return SQ.Page({ title: t("title"), subtitle: t("subtitle"), actions: [h("a", { href: "#/activity", style: { alignSelf: "center" } }, t("activityLog")), SQ.can("runs:create") ? SQ.Button({ variant: "primary", onClick: () => notReal(SQ.T("whatNewRun")) }, t("start")) : null] },
      SQ.Section({}, SQ.List(t("listLabel"), SQ.Row({
        href: "/runs/" + r.id,
        attrs: { "data-tour": "run-row" },
        title: h("span", { style: { display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" } }, F.dateTime(r.created_at, tz()), SQ.Badge({ tone: st.tone, glyph: st.glyph }, st.label)),
        sub: [t("trigger.manual"), t("summary.drafted", { count: r.summary.drafted }), r.summary.awaiting_approval ? t("summary.waiting", { count: r.summary.awaiting_approval }) : null, t("summary.sent", { count: r.summary.sent })].filter(Boolean).join(" · "),
      }))));
  };

  /* ---------------------------------------------------------------- ActionCard */
  function forecastText(p) {
    const te = SQ.t("evidence");
    const F = SQ.fmt();
    const m = p.forecast_line_msg;
    const prm = (m && m.params) || {};
    if (m && m.code === "fc.not_expected") return te("forecast.lineNot");
    if (m && m.code === "fc.likely" && typeof prm.date === "string") {
      const end = typeof prm.end === "string" ? prm.end : prm.date;
      if (SQ.beyondForecastLimit(prm.date)) return te("forecast.lineNot");
      const how = prm.method ? SQ.METHOD(prm.method) : null;
      if (end === prm.date) return te("forecast.lineSingle", { date: F.date(prm.date), method: how });
      return te("forecast.line", { range: F.dateRange(prm.date, end), method: how });
    }
    return p.forecast_line ? SQ.sv(p.forecast_line, m) : null;
  }
  function withLinks(text, replyUrl) {
    const parts = text.split(/(https?:\/\/[^\s]+)/g);
    return parts.map((part) => (/^https?:\/\//.test(part) ? h("span.col-replyLink", { dir: "ltr", title: SQ.T("replyLinkTitle"), "data-testid": part === replyUrl ? "reply-link" : undefined }, part) : part));
  }
  SQ.MessagePreview = (a, full) => {
    const t = SQ.t("actionCard");
    const tc = SQ.t("common");
    const p = a.payload;
    const rtl = p.language === "ar" || /[؀-ۿ]/.test(p.body.slice(0, 80));
    const long = p.body.length > 360;
    const body = h("div.col-previewBody" + (!full && long ? ".col-previewClamp" : ""), { dir: rtl ? "rtl" : "ltr", lang: rtl ? "ar" : "en", "data-testid": "message-body" },
      p.body.split(/\n{2,}/).map((para) => h("p", withLinks(para, p.reply_url))));
    const wrap = h("div.col-preview", { "data-channel": p.channel, "data-tour": "preview" },
      h("div.col-previewHead", h("span", p.channel === "whatsapp" ? t("channel.whatsapp") : t("channel.email")), p.to ? h("span.col-previewTo", { dir: "auto" }, t("preview.to", { to: p.to })) : null, h("span", rtl ? tc("language.ar") : tc("language.en"))),
      p.subject ? h("p.col-previewSubject", { dir: "auto", lang: rtl ? "ar" : "en" }, p.subject) : null, body);
    if (long && !full) {
      const btn = SQ.Button({ variant: "plain", attrs: { "aria-expanded": "false" }, onClick: () => {
        const open = body.classList.toggle("col-previewClamp");
        btn.setAttribute("aria-expanded", String(!open));
        btn.textContent = open ? t("preview.showAll") : tc("action.showLess");
      } }, t("preview.showAll"));
      wrap.appendChild(btn);
    }
    return wrap;
  };
  SQ.ActionCard = (a, { selected, onSelect, canApprove, canEdit, handlers }) => {
    const t = SQ.t("actionCard");
    const tc = SQ.t("common");
    const F = SQ.fmt();
    const p = a.payload;
    const waiting = a.status === "awaiting_approval";
    const scheduled = a.status === "approved" && !!a.not_before;
    const st = scheduled ? { label: t("status.scheduled", { when: F.dateTime(a.not_before, tz()) }), tone: "accent", glyph: "◷", hint: t("status.scheduledHint") } : SQ.actionStatus(a.status);
    const ft = forecastText(p);
    const facts = h("dl.col-facts", { "data-tour": "why-now" },
      h("div", h("dt", t("fact.whyNow")), h("dd", { dir: "auto" }, p.reason_msgs && p.reason_msgs.length ? SQ.sv.list(p.reason.split("; "), p.reason_msgs).join("; ") : p.reason)),
      ft ? h("div", h("dt", t("fact.forecast")), h("dd", { dir: "auto" }, ft)) : null,
      p.reply_url ? h("div", h("dt", t("fact.replyLink")), h("dd", t("reply.body"))) : null,
      p.planned_send_at ? h("div", h("dt", waiting ? t("fact.willSend") : t("fact.plannedFor")), h("dd", F.dateTime(p.planned_send_at, tz()), p.send_time_reason ? h("span.col-why", { dir: "auto" }, " · " + SQ.sv(p.send_time_reason, p.send_time_reason_msg)) : null)) : null);
    const lines = p.invoices && p.invoices.length ? h("table.col-lines", h("caption.srOnly", t("lines.caption")),
      h("thead", h("tr", h("th", { scope: "col" }, t("lines.invoice")), h("th", { scope: "col" }, t("lines.due")), h("th.col-num", { scope: "col" }, t("lines.overdue")), h("th.col-num", { scope: "col" }, t("lines.amount")))),
      h("tbody", p.invoices.map((l) => h("tr", h("td", { dir: "auto" }, l.number), h("td", F.date(l.due_date)), h("td.col-num", l.days_overdue > 0 ? t("lines.daysOverdue", { n: l.days_overdue }) : l.days_overdue === 0 ? t("lines.today") : t("lines.inDays", { n: -l.days_overdue })), h("td.col-num", F.money(l.amount_due, p.currency)))))) : null;
    const card = h("article.col-actionCard", { "data-card": "", "data-selected": selected ? "true" : undefined, "data-status": a.status, "data-tour": "card-" + a.customer_name, "aria-labelledby": a.id + "-name" },
      h("header.col-actionHead",
        waiting && onSelect ? h("input.col-select", { type: "checkbox", id: "sel-" + a.id, checked: !!selected, disabled: !canApprove, "aria-label": t("select", { name: a.customer_name }), onchange: (e) => onSelect(e.target.checked) }) : null,
        h("div.col-actionWho", h("h3.col-customer", { id: a.id + "-name" }, h("bdi", a.customer_name)),
          h("div.col-badges", SQ.Badge({ tone: "neutral" }, p.stage_label), SQ.Badge({ tone: "neutral" }, p.channel === "whatsapp" ? t("channel.whatsapp") : t("channel.email")),
            !waiting ? SQ.Badge({ tone: st.tone, glyph: st.glyph, title: st.hint }, st.label) : null)),
        h("div.col-amount", h("span.col-amountValue", { "data-numeric": "" }, F.money(p.total_due, p.currency)), h("span.col-amountLabel", t("amount.overdue")))),
      facts, lines,
      SQ.asEvidence(p.evidence) ? h("div", { "data-tour": "action-evidence" }, SQ.EvidenceBlock(p.evidence, { help: true })) : null,
      SQ.MessagePreview(a),
      p.fidelity && !p.fidelity.ok ? h("p.col-fidelityBad", { role: "alert" }, "! " + t("fidelity.bad", { problems: (p.fidelity.problems || []).join("; ") })) : null);
    if (!waiting) {
      card.appendChild(h("div.col-result", { "aria-live": "polite", "data-tour": "result-" + a.customer_name },
        h("span.col-resultStatus", { "data-tone": st.tone }, h("span", { "aria-hidden": "true" }, st.glyph), " " + st.label),
        a.status === "sent" ? h("span.col-resultDetail", a.receipt && a.receipt.at ? t("result.acceptedAt", { when: F.dateTime(a.receipt.at, tz()) }) : t("result.accepted")) : null,
        a.status === "rejected" && a.reason ? h("span.col-resultDetail", t("result.reason", { reason: a.reason })) : null,
        a.status === "approved" ? h("span.col-resultDetail", scheduled ? t("result.scheduled") : t("result.queued")) : null));
    }
    if (waiting) {
      card.appendChild(h("footer.col-actionFoot",
        !canApprove ? h("span.col-ownerNote", t("foot.viewOnly")) : null,
        h("div.col-footButtons",
          canEdit ? SQ.Button({ variant: "plain", onClick: () => handlers.onSkip(a), attrs: { "data-tour": "skip-" + a.customer_name } }, tc("action.skip")) : null,
          canEdit ? SQ.Button({ variant: "secondary", onClick: () => handlers.onEdit(a), attrs: { "data-tour": "edit-" + a.customer_name } }, tc("action.edit")) : null,
          SQ.Button({ variant: "primary", disabled: !canApprove, onClick: () => handlers.onApprove(a), label: t("approveAria", { name: a.customer_name }), attrs: { "data-tour": "approve-" + a.customer_name } }, tc("action.approve")))));
    }
    return card;
  };

  /* ---------------------------------------------------------------- Edit and skip sheets */
  SQ.openEdit = (a, preset) => {
    const t = SQ.t("actionSheets");
    const tc = SQ.t("common");
    const rtl = a.payload.language === "ar";
    const err = h("div", { "data-tour": "edit-error" });
    const subject = h("input.ui-input", { value: a.payload.subject || "", dir: "auto" });
    const body = h("textarea.ui-input", { rows: "14", dir: rtl ? "rtl" : "ltr", lang: rtl ? "ar" : "en", style: rtl ? { fontFamily: "var(--font-arabic)", lineHeight: "1.8" } : null, "data-tour": "edit-body" });
    body.value = preset != null ? preset : a.payload.body;
    let sheet;
    const save = () => {
      const r = SQ.saveEdit(a.id, subject.value, body.value);
      err.innerHTML = "";
      if (!r.ok) {
        err.appendChild(SQ.Notice({ tone: "err" }, h("strong", { style: { display: "block" } }, t("edit.mismatch")), SQ.errorText(r.body, 422),
          h("ul", { style: { marginBlockStart: "6px", paddingInlineStart: "18px" } }, r.problems.map((x) => h("li", x)))));
        return false;
      }
      sheet.close();
      S().ui.runNotice = { tone: "ok", text: SQ.t("runs")("edit.saved") };
      SQ.render();
      return true;
    };
    sheet = SQ.openSheet({
      id: "edit", wide: true,
      title: SQ.rich(t("edit.title", { name: SQ.slot("name") }), { name: h("bdi", { dir: "auto" }, a.customer_name) }),
      body: h("div.ui-formStack", SQ.Notice({}, t("edit.notice", { brand: "Duetide" })), err, a.payload.channel === "email" ? SQ.Field(t("edit.subject"), subject) : null, SQ.Field(t("edit.message"), body)),
      footer: [SQ.Button({ onClick: () => sheet.close() }, tc("action.cancel")), SQ.Button({ variant: "primary", onClick: save, attrs: { "data-tour": "edit-save" } }, t("edit.save"))],
    });
    sheet.save = save;
    sheet.body = body;
    SQ.activeEdit = sheet;
    return sheet;
  };
  SQ.openSkip = (acts) => {
    const t = SQ.t("actionSheets");
    const tc = SQ.t("common");
    let why = "spoke";
    const err = h("div");
    const note = h("input.ui-input", { "data-tour": "skip-note" });
    const segWrap = h("div");
    const drawSeg = () => {
      segWrap.innerHTML = "";
      segWrap.appendChild(SQ.Segmented({ label: t("skip.reason"), value: why, options: ["paid", "spoke", "contact", "other"].map((r) => ({ value: r, label: t("skip.reason." + r) })), onChange: (v) => {
        why = v;
        drawSeg();
        segWrap.querySelector('[aria-checked="true"]').focus();
      } }));
    };
    drawSeg();
    let sheet;
    const submit = () => {
      if (why === "other" && !note.value.trim()) {
        err.innerHTML = "";
        err.appendChild(SQ.Notice({ tone: "err" }, t("skip.needWhy")));
        return;
      }
      const label = t("skip.reason." + why);
      SQ.skip(acts.map((x) => x.id), note.value.trim() ? label + ": " + note.value.trim() : label);
      sheet.close();
      S().ui.runNotice = { tone: "ok", text: SQ.t("runs")("skip.done", { count: acts.length }) };
      SQ.render();
    };
    sheet = SQ.openSheet({
      id: "skip",
      title: acts.length === 1 ? SQ.rich(t("skip.titleOne", { name: SQ.slot("name") }), { name: h("bdi", { dir: "auto" }, acts[0].customer_name) }) : t("skip.titleMany", { count: acts.length }),
      body: h("div.ui-formStack", h("p.ui-muted", t("skip.body", { brand: "Duetide" })), err, h("div.ui-field", h("span.ui-fieldLabel", t("skip.reason")), segWrap), SQ.Field(t("skip.note"), note)),
      footer: [SQ.Button({ onClick: () => sheet.close() }, tc("action.cancel")), SQ.Button({ variant: "destructive", onClick: submit, attrs: { "data-tour": "skip-confirm" } }, t("skip.dontSend"))],
    });
    sheet.note = note;
    sheet.submit = submit;
    sheet.setWhy = (v) => {
      why = v;
      drawSeg();
    };
    SQ.activeSkip = sheet;
    return sheet;
  };

  /* ---------------------------------------------------------------- Run review */
  SQ.doApprove = (ids) => {
    const t = SQ.t("runs");
    const F = SQ.fmt();
    const r = SQ.approve(ids);
    const what = F.list([r.dispatch.scheduled.length ? t("approve.scheduled", { count: r.dispatch.scheduled.length }) : null].filter(Boolean));
    const head = what ? t("approve.headWhat", { count: r.approved.length, what }) : t("approve.head", { count: r.approved.length });
    S().ui.runNotice = { tone: "ok", text: t("approve.ok", { head }), fastForward: true };
    S().ui.selected = [];
    S().ui.runTab = "results";
    SQ.render();
  };
  SQ.fastForward = () => {
    const sent = SQ.sendScheduled();
    S().ui.runNotice = { tone: "ok", text: SQ.T("sentNotice", { count: sent.length }) };
    SQ.render();
    if (sent.some((a) => a.customer_name === "14096")) {
      setTimeout(() => {
        if (SQ.replyArrives()) {
          SQ.toast(SQ.T("replyToast", { name: "14096" }), { href: "/replies", label: SQ.t("today")("replies.review") });
          SQ.render();
        }
      }, SQ.tourRunning ? 0 : 1500);
    }
  };
  SQ.screens.run = (id) => {
    const t = SQ.t("runs");
    const te = SQ.t("evidence");
    const F = SQ.fmt();
    const ui = S().ui;
    const run = SQ.runView();
    const acts = S().actions;
    const waiting = acts.filter((a) => a.status === "awaiting_approval").sort((a, b) => (b.payload.priority || 0) - (a.payload.priority || 0));
    const RESULT = ["approved", "sending", "sent", "delivered", "read", "failed", "rejected"];
    const results = acts.filter((a) => RESULT.indexOf(a.status) >= 0);
    const skippedCustomers = S().skipped;
    const tab = ui.runTab || (waiting.length ? "waiting" : results.length ? "results" : "skipped");
    const canApprove = SQ.can("actions:approve");
    const selected = waiting.filter((a) => ui.selected.indexOf(a.id) >= 0);
    const handlers = {
      onApprove: (a) => SQ.doApprove([a.id]),
      onEdit: (a) => SQ.openEdit(a),
      onSkip: (a) => SQ.openSkip([a]),
    };
    const st = SQ.runStatus(run.status);
    const stages = SQ.STAGES.map(([key, aliases], i) => {
      const step = run.steps.find((x) => aliases.indexOf(x.name) >= 0);
      const ORDER = { awaiting_approval: 4, sending: 5, completed: 7 };
      const reached = ORDER[run.status] || 0;
      let state = step ? (step.status === "done" ? "done" : step.status === "running" ? "current" : "pending") : run.status === "completed" ? "done" : i < reached ? "done" : i === reached ? "current" : "pending";
      if (key === "approve") state = run.status === "awaiting_approval" ? "current" : ["sending", "completed"].indexOf(run.status) >= 0 ? "done" : state;
      if (key === "send") state = run.status === "sending" ? "current" : run.status === "completed" ? "done" : "pending";
      if (key === "done") state = run.status === "completed" ? "done" : "pending";
      return { key, state, step };
    });
    const tst = SQ.t("stageTimeline");
    const timeline = h("div.col-timelineWrap", { "data-tour": "timeline" }, h("p.srOnly", tst("runStatus", { status: st.label })),
      h("ol.col-timeline", { "aria-label": tst("stagesLabel") }, stages.map((s) => h("li.col-stage", { "data-state": s.state, "data-stage": s.key, "aria-current": s.state === "current" ? "step" : undefined },
        h("span.col-stageDot", { "aria-hidden": "true" }, s.state === "done" ? "✓" : ""),
        h("span.col-stageText", h("span.col-stageLabel", SQ.t("labels")("stage." + s.key + ".label")),
          h("span.col-stageNote", h("span.srOnly", tst("state." + s.state) + ". "), s.state === "current" && s.key === "approve" ? tst("yourTurn") : s.step && s.step.note ? h("bdi", SQ.sv(s.step.note, s.step.note_msg)) : s.step && s.state === "done" && s.step.finished_at ? F.time(s.step.finished_at, tz()) : ""))))));
    const notice = ui.runNotice ? h("div", { style: { marginBlockEnd: "16px" }, "data-tour": "run-notice" }, SQ.Notice({ tone: ui.runNotice.tone }, ui.runNotice.text,
      ui.runNotice.fastForward && acts.some((a) => a.status === "approved") ? h("div.demo-inline", { style: { marginBlockStart: "8px" } }, h("span.demo-tag", SQ.T("demoTag")), " ", SQ.Button({ variant: "secondary", onClick: SQ.fastForward, attrs: { "data-tour": "fast-forward" } }, SQ.T("fastForward"))) : null)) : null;
    const toolbar = h("div.col-toolbar", SQ.Segmented({ label: t("tabs.label"), value: tab, onChange: (v) => {
      ui.runTab = v;
      SQ.render();
    }, options: [{ value: "waiting", label: t("tabs.waiting", { count: waiting.length }) }, { value: "results", label: t("tabs.results", { count: results.length }) }, { value: "skipped", label: t("tabs.skipped", { count: skippedCustomers.length }) }] }),
    tab === "waiting" && canApprove && waiting.length ? h("label.ui-check", h("input", { type: "checkbox", checked: waiting.every((a) => ui.selected.indexOf(a.id) >= 0), "data-tour": "select-all", onchange: (e) => {
      ui.selected = e.target.checked ? waiting.map((a) => a.id) : [];
      SQ.render();
    } }), t("selectAll", { count: waiting.length })) : null);
    let body;
    if (tab === "waiting") {
      body = h("section", { "aria-label": t("waiting.region") }, !waiting.length
        ? SQ.Card(null, SQ.Empty({ title: t("waiting.emptyTitle"), body: results.length ? t("waiting.emptyHandled") : t("waiting.emptyNone") }))
        : h("div.col-cardList", !canApprove ? SQ.Notice({ tone: "warn", attrs: { "data-tour": "viewer-note" } }, t("viewerNote")) : null,
          waiting.map((a) => SQ.ActionCard(a, { selected: ui.selected.indexOf(a.id) >= 0, canApprove, canEdit: canApprove, handlers, onSelect: (v) => {
            ui.selected = v ? ui.selected.concat([a.id]) : ui.selected.filter((x) => x !== a.id);
            SQ.render();
          } }))));
      if (selected.length) {
        const total = SQ.sumMoney(selected.map((a) => a.payload.total_due));
        const cur = selected[0].payload.currency;
        body.appendChild(h("div.col-batchBar", { role: "region", "aria-label": t("batch.region"), "data-tour": "batch-bar" },
          h("span.col-batchText", SQ.rich(t("batch.summary", { selected: SQ.slot("selected"), amount: F.money(total, cur) }), { selected: h("strong", t("batch.selected", { count: selected.length })) })),
          h("span.col-batchNote", t("batch.attentionNone")),
          SQ.Button({ onClick: () => {
            ui.selected = [];
            SQ.render();
          } }, t("batch.clear")),
          SQ.Button({ onClick: () => SQ.openSkip(selected) }, t("batch.skip")),
          SQ.Button({ variant: "primary", large: true, onClick: () => SQ.doApprove(selected.map((a) => a.id)), attrs: { "data-tour": "batch-approve" } }, t("batch.approve", { count: selected.length, amount: F.money(total, cur) }))));
      }
    } else if (tab === "results") {
      const approvedTotal = results.filter((a) => a.status !== "rejected").length;
      const scheduledCount = results.filter((a) => a.status === "approved" && a.not_before).length;
      const resolved = results.filter((a) => ["sent", "delivered", "read", "failed"].indexOf(a.status) >= 0).length + scheduledCount;
      body = h("section", { "aria-label": t("results.region") },
        approvedTotal > 0 ? SQ.Card({ attrs: { style: "margin-block-end:16px" } }, h("div.ui-stack",
          h("div.ui-inline", { style: { justifyContent: "space-between" } }, h("strong", t(scheduledCount > 0 ? "results.doneScheduled" : "results.done", { done: resolved, total: approvedTotal, scheduled: scheduledCount }))),
          SQ.Progress({ value: resolved, max: approvedTotal, label: t("results.progress") }),
          h("p.ui-muted.ui-small", t("results.receiptsNote")))) : null,
        !results.length ? SQ.Card(null, SQ.Empty({ title: t("results.emptyTitle"), body: t("results.emptyBody") }))
          : h("div.col-cardList", results.map((a) => SQ.ActionCard(a, { canApprove, canEdit: false, handlers: {} }))));
    } else {
      const groups = SQ.groupSkips(skippedCustomers);
      const active = ui.skipFilter ? groups.find((g) => g.key === ui.skipFilter) : null;
      const rows = active ? active.items : groups.reduce((acc, g) => acc.concat(g.items), []);
      const visible = rows.slice(0, ui.skipShown);
      const left = rows.length - visible.length;
      const skippedByYou = acts.filter((a) => a.status === "skipped");
      body = SQ.Section({ title: t("skipped.title") },
        SQ.Card({ attrs: { style: "margin-block-end:16px", "data-tour": "skip-groups" } }, SQ.SkipReasons(groups, { active: ui.skipFilter, onShow: groups.length > 1 ? (k) => {
          ui.skipFilter = k;
          ui.skipShown = 50;
          SQ.render();
        } : null })),
        h("p.ui-muted.ui-small", { style: { marginBlockEnd: "8px" }, "aria-live": "polite" }, active ? te("skip.showingGroup", { shown: F.number(visible.length), total: F.number(rows.length), reason: SQ.skipTitle(active) }) : te("skip.showingAll", { shown: F.number(visible.length), total: F.number(rows.length) })),
        SQ.List(t("skipped.listLabel"), visible.map((sc) => SQ.Row({ href: "/customers/" + sc.customer_id, title: h("bdi", sc.customer_name), sub: h("span", { dir: "auto" }, SQ.sv(sc.detail, sc.detail_msg) || sc.reason) })),
          skippedByYou.map((a) => SQ.Row({ href: "/customers/" + a.target, title: a.customer_name, sub: a.reason, trail: F.money(a.payload.total_due, a.payload.currency) }))),
        left > 0 ? h("div", { style: { textAlign: "center", marginBlockStart: "16px" } }, SQ.Button({ onClick: () => {
          ui.skipShown += 100;
          SQ.render();
        } }, te("skip.more", { count: Math.min(100, left) }))) : null);
    }
    return SQ.Page({ title: t("review.title"), back: { href: "/runs", label: t("title") },
      subtitle: h("span.ui-inline", { style: { gap: "8px", flexWrap: "wrap" } }, h("span", t("review.subtitle", { when: F.dateTime(run.created_at, tz()) })), SQ.Badge({ tone: st.tone, glyph: st.glyph }, st.label)) },
      SQ.Section({}, SQ.Card(null, timeline)), notice, toolbar, body,
      h("p.ui-muted.ui-small", { style: { marginBlockStart: "32px" } }, t("trace.note")));
  };

  /* ---------------------------------------------------------------- Customers */
  SQ.screens.customers = () => {
    const t = SQ.t("customers");
    const tc = SQ.t("common");
    const te = SQ.t("evidence");
    const F = SQ.fmt();
    const ui = S().ui;
    const q = ui.custQuery.trim().toLowerCase();
    let rows = SQ.customerRows();
    if (q) rows = rows.filter((c) => c.name.toLowerCase().indexOf(q) >= 0 || (c.email || "").toLowerCase().indexOf(q) >= 0);
    if (ui.custRisk) rows = rows.filter((c) => c.risk === ui.custRisk);
    const shown = rows.slice(0, ui.custShown);
    const search = h("input.ui-input#customer-search", { type: "search", placeholder: t("list.searchPlaceholder"), value: ui.custQuery, "data-tour": "customer-search", oninput: (e) => {
      ui.custQuery = e.target.value;
      ui.custShown = 50;
      SQ.render({ keepScroll: true });
    } });
    return SQ.Page({ title: t("list.title"), subtitle: t("list.subtitle") },
      h("div.col-toolbar", h("label.col-searchInput", h("span.srOnly", t("list.search")), search),
        SQ.Segmented({ label: t("list.riskFilter"), value: ui.custRisk, onChange: (v) => {
          ui.custRisk = v;
          ui.custShown = 50;
          SQ.render({ keepScroll: true });
        }, options: [{ value: "", label: tc("state.all") }, { value: "high", label: t("list.risk.high") }, { value: "medium", label: t("list.risk.medium") }, { value: "low", label: t("list.risk.low") }] })),
      SQ.Section({},
        !shown.length ? SQ.Card(null, SQ.Empty({ title: t("list.noMatch.title"), body: t("list.noMatch.body"), action: SQ.Button({ onClick: () => {
          ui.custQuery = "";
          ui.custRisk = "";
          SQ.render();
        } }, te("customers.clearFilters")) }))
          : SQ.List(t("list.title"), shown.map((cu) => {
            const rl = SQ.riskLook(cu.risk);
            return SQ.Row({ href: "/customers/" + cu.id, attrs: { "data-tour": "customer-" + cu.name },
              title: h("span.ui-inline", h("span", { dir: "auto" }, cu.name)),
              sub: h("span.ui-inline", { style: { gap: "6px" } }, SQ.Badge({ tone: rl.tone, glyph: "●", title: SQ.sv(cu.risk_reason, cu.risk_reason_msg) }, rl.label), h("span", { dir: "auto" }, SQ.sv(cu.risk_reason, cu.risk_reason_msg)),
                h("span", t("list.lastContact", { when: F.relative(cu.last_contact_at) })), cu.open_promise ? h("span", t("list.promised", { date: F.date(cu.open_promise.promised_date) })) : null),
              trail: h("span", { style: { display: "flex", flexDirection: "column", alignItems: "flex-end", textAlign: "end" } }, h("strong", { style: { color: "var(--label)" } }, F.money(cu.overdue_amount, cu.currency)), h("span.ui-small", t("list.overdue"))) });
          })),
        rows.length > shown.length ? h("div", { style: { textAlign: "center", marginTop: "16px" } }, SQ.Button({ onClick: () => {
          ui.custShown += 50;
          SQ.render({ keepScroll: true });
        } }, tc("action.showMore"))) : null));
  };

  /* ---------------------------------------------------------------- A customer */
  SQ.screens.customer = (id) => {
    const t = SQ.t("customers");
    const te = SQ.t("evidence");
    const rt = SQ.t("riskPanels");
    const F = SQ.fmt();
    let cu = SQ.customerDetail(id);
    const row = SQ.customerRows().find((c) => c.id === id);
    if (!cu && !row) return SQ.Page({ title: SQ.t("shell")("notFound.title"), back: { href: "/customers", label: t("list.title") } }, SQ.Card(null, SQ.Empty({ title: SQ.t("shell")("notFound.body") })));
    if (!cu) {
      // Only twelve customers' full pages were captured; the rest show their list row and say so.
      return SQ.Page({ title: h("span", { dir: "auto" }, row.name), back: { href: "/customers", label: t("list.title") },
        subtitle: h("span.ui-inline", SQ.Badge({ tone: SQ.riskLook(row.risk).tone, glyph: "●" }, SQ.riskLook(row.risk).label), h("span", { dir: "auto" }, SQ.sv(row.risk_reason, row.risk_reason_msg))) },
        SQ.Section({}, SQ.Card(null, h("div.ui-grid3", SQ.Stat({ label: t("detail.overdue"), value: F.money(row.overdue_amount, row.currency, { cents: false }), sub: t("detail.openTotal", { amount: F.money(row.amount_due, row.currency) }) })))),
        SQ.Notice({}, SQ.T("customerNotCaptured")));
    }
    const risk = SQ.customerRisk(id);
    const f = cu.forecast;
    let forecast = null;
    if (f && f.expected_pay_date && f.invoices && f.invoices.length) {
      const pick = f.invoices.find((x) => x.expected_pay_date === f.expected_pay_date) || f.invoices[f.invoices.length - 1];
      forecast = Object.assign({}, pick, { expected_pay_date: f.expected_pay_date, evidence: f.evidence || pick.evidence, range_tested: f.range_tested });
    }
    const rl = SQ.riskLook(cu.risk);
    const behaviour = risk.behaviour;
    const bl = SQ.behaviourLook(behaviour.behaviour_state);
    const sumP = behaviour.summary_params;
    const behaviourSentence = sumP && sumP.state === "not_enough_history" ? rt("beh.sumNotEnough", { count: sumP.count || 0, min: sumP.min || 0 }) : behaviour.summary;
    const cl = risk.credit_limit;
    const rec = risk.recommended_limit;
    const cur = risk.currency || rec.currency;
    const u = cl.utilisation;
    const hist = S().actions.filter((a) => a.target === id);
    const reps = S().replies.filter((r) => r.customer_id === id);
    const forecastSub = !forecast ? null
      : forecast.p_paid != null ? t("detail.ifPaid", { chance: F.percent(forecast.p_paid), date: F.date(forecast.expected_pay_date), range: F.dateRange(forecast.p10_date, forecast.p90_date), method: SQ.METHOD(forecast.method) }) + (forecast.range_tested === false ? " · " + te("forecast.rangeUntested") : "")
        : t("detail.forecastSub", { range: F.dateRange(forecast.p10_date, forecast.p90_date), method: SQ.METHOD(forecast.method) });
    return SQ.Page({ title: h("span", { dir: "auto" }, cu.name), back: { href: "/customers", label: t("list.title") },
      subtitle: h("span.ui-inline", { "data-tour": "customer-risk" }, SQ.Badge({ tone: rl.tone, glyph: "●" }, rl.label), h("span", { dir: "auto" }, SQ.sv(cu.risk_reason, cu.risk_reason_msg))) },
      SQ.Section({}, SQ.Card({ attrs: { "data-tour": "customer-stats" } }, h("div.ui-grid3",
        SQ.Stat({ label: t("detail.overdue"), value: F.money(cu.overdue_amount, cu.currency, { cents: false }), sub: t("detail.openTotal", { amount: F.money(cu.amount_due, cu.currency) }) }),
        SQ.Stat({ label: t("detail.usuallyPays"), value: h("span", { style: { fontSize: "var(--text-title3)" } }, cu.behaviour && cu.behaviour.paid_invoices ? cu.behaviour.summary : t("detail.notEnoughHistory")), sub: SQ.Badge({ tone: bl.tone, glyph: bl.glyph }, bl.label) }),
        SQ.Stat({ label: t("detail.likelyToPay"), value: h("span", { style: { fontSize: "var(--text-title3)" } }, forecast ? F.date(forecast.expected_pay_date) : "—"), sub: forecastSub })),
      forecast && SQ.asEvidence(forecast.evidence) ? h("div", { style: { marginBlockStart: "12px" } }, SQ.EvidenceBlock(forecast.evidence, { label: te("how.summaryFor", { what: t("detail.likelyToPay") }), help: true })) : null)),
      h("div.ui-grid2",
        SQ.Section({ title: t("section.behaviour") }, SQ.Card(null, h("div.rk-stack", h("div.ui-inline", SQ.Badge({ tone: bl.tone, glyph: bl.glyph }, bl.label)), h("p", behaviourSentence)))),
        SQ.Section({ title: t("section.credit") }, SQ.Card(null, h("div.rk-stack", { "data-tour": "credit-limit" },
          h("div.rk-limitHead", SQ.Stat({ label: rt("limit.inForce"), value: cl.in_force !== null ? F.money(cl.in_force, cur, { cents: false }) : rt("limit.none"), sub: cl.source === "recommended" ? rt("limit.recommendedSub") : rt("limit.noLimitSub") }),
            SQ.Badge({ tone: cl.source === "owner" ? "accent" : "neutral", glyph: cl.source === "owner" ? "◆" : "○" }, cl.source === "owner" ? rt("limit.badgeOwner") : cl.source === "recommended" ? rt("limit.badgeRecommended") : rt("limit.badgeNone"))),
          cl.in_force !== null && u !== null ? h("div.rk-stack", { style: { gap: "6px" } }, SQ.Progress({ value: Math.min(u, 1), max: 1, label: rt("limit.usedLabel"), tone: u > 1 ? "err" : u > 0.8 ? "warn" : undefined }),
            h("p.rk-fine", SQ.rich(rt(u > 1 ? "limit.usageOver" : "limit.usage", { open: F.money(risk.open_amount, cur, { cents: false }), limit: F.money(cl.in_force, cur, { cents: false }), pct: SQ.slot("pct") }), { pct: h("strong", F.percent(u)) }))) : null,
          risk.alert ? SQ.Notice({ tone: "warn", glyph: "!" }, h("strong", rt("alert.pause")), h("ul.rk-reasons", (risk.alert.reason_items || []).map((x) => h("li", x.kind === "over_limit" ? rt(x.limit_source === "owner" ? "alert.overLimitOwner" : "alert.overLimitRecommended", { open: F.money(x.open, x.currency, { cents: true }), limit: F.money(x.limit, x.currency, { cents: true }) }) : ""))), h("span.rk-fine", rt("alert.note", { brand: "Duetide" }))) : null,
          h("div.rk-recommend", h("p.rk-fineStrong", rec.amount !== null ? rt("limit.recommended", { amount: F.money(rec.amount, rec.currency || cur, { cents: false }) }) : rt("limit.recommendedNone")), h("p.rk-fine", { dir: "auto" }, rec.reasoning)),
          h("p.rk-fine", rt("limit.advice")))))),
      SQ.Section({ title: t("section.invoices") }, SQ.Card({ tight: true, attrs: { "data-tour": "customer-invoices" } }, h("div.ui-tableWrap", h("table.ui-table", h("caption.srOnly", t("section.invoices")),
        h("thead", h("tr", h("th", t("invoices.col.invoice")), h("th", t("invoices.col.due")), h("th.ui-num", t("invoices.col.amountDue")), h("th", t("invoices.col.status")))),
        h("tbody", cu.invoices.map((inv) => {
          const prm = SQ.S.replyArrived && cu.open_promise && cu.promises && cu.promises.find((p) => p.invoice_id === inv.id && p.status === "open");
          return h("tr", h("td", { dir: "auto" }, inv.number), h("td", F.date(inv.due_date), inv.days_overdue > 0 ? h("div.ui-small.ui-muted", t("invoices.daysOverdue", { count: inv.days_overdue })) : null),
            h("td.ui-num", F.money(inv.amount_due, inv.currency)),
            h("td", h("div.ui-inline", { style: { gap: "4px" } }, inv.days_overdue > 0 ? SQ.Badge({ tone: "warn", glyph: "!" }, t("invoices.overdue")) : SQ.Badge({}, t("invoices.open")), prm ? SQ.Badge({ tone: "accent" }, t("invoices.promised", { date: F.date(prm.promised_date) })) : null)));
        })))))),
      h("div.ui-grid2",
        SQ.Section({ title: t("section.history") }, !hist.length ? SQ.Card(null, SQ.Empty({ title: t("history.empty.title"), body: t("history.empty.body", { brand: "Duetide" }) }))
          : SQ.List(t("section.history"), hist.map((a) => {
            const st = SQ.actionStatus(a.status);
            return SQ.Row({ href: "/runs/" + a.run_id, title: t("history.item", { stage: a.payload.stage_label, channel: t("channel.email") }), sub: F.dateTime((a.receipt && a.receipt.at) || a.approved_at || a.payload.planned_send_at, tz()), trail: SQ.Badge({ tone: st.tone, glyph: st.glyph }, st.label) });
          }))),
        SQ.Section({ title: t("section.replies") }, !reps.length ? SQ.Card(null, SQ.Empty({ title: t("replies.empty.title"), body: t("replies.empty.body") }))
          : h("div.rk-replyList", reps.map((rp) => SQ.ReplyCard(rp, { showCustomer: false })))),
        SQ.Section({ title: t("section.contact") }, SQ.Card(null, h("div.ui-formStack",
          SQ.Field(t("contact.email"), h("input.ui-input", { type: "email", value: cu.email || "", disabled: true })),
          h("div.ui-field", h("span.ui-fieldLabel", t("contact.messageLanguage")), h("span", cu.language === "ar" ? "العربية" : cu.language === "en" ? "English" : t("contact.companyDefault")), h("span.ui-small.ui-muted", t("contact.messageLanguageHint"))),
          h("p.ui-small.ui-muted", SQ.T("contactReadOnly")))))));
  };
})();
