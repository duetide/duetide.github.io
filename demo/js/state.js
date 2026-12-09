/* Duetide interactive demo: state held in memory, and the actions a visitor can take.
 *
 * Starting state = the frozen API responses. Every action changes this copy only:
 * nothing is sent, nothing leaves the browser. Where the product's rule is simple and
 * fully known (the ledger check on an edited message, the status a draft moves to),
 * it is reproduced here; where it is not (the cash engine's simulation), the demo
 * switches between responses the real engine produced. */
(function () {
  "use strict";
  const SQ = window.SQ;

  SQ.fresh = () => {
    const D = SQ.data;
    const tmpl = D.run.summary.skipped_compact.templates;
    const skipped = D.run.summary.skipped_compact.customers.map((r) => Object.assign({ customer_id: r[0], customer_name: r[1] }, tmpl[r[2]]));
    return {
      role: "owner",
      actions: SQ.clone(D.actions).map((a) => Object.assign(a, { not_before: null, receipt: null, reason: a.reason || null })),
      skipped,
      replies: [],
      replyArrived: false,
      sentIds: [],
      cashBalance: "50000",
      ui: {
        runTab: null, selected: [], runNotice: null,
        custQuery: "", custRisk: "", custShown: 50,
        skipFilter: null, skipShown: 50,
        repliesFilter: "open", repliesNotice: null,
        resultsPeriod: "30d", settingsSection: "team",
        assistantOpen: false, assistantNote: null,
        importItem: null, importState: null, importAck: false, importChecked: false, importResult: null, importKind: null,
      },
    };
  };

  SQ.reset = () => {
    SQ.closeAllSheets();
    SQ.S = SQ.fresh();
    SQ.toast && SQ.toast(null);
  };

  /** "me" for the role the visitor is viewing as (the API's own /auth/me answers). */
  SQ.me = () => SQ.data.me[SQ.S.role === "viewer" ? "viewer" : "owner"];
  SQ.can = (perm) => SQ.me().permissions.indexOf(perm) >= 0;
  SQ.tz = () => SQ.data.me.owner.org.timezone;

  /* ---------------------------------------------------------------- the ledger check */
  // A port of collections_agent/templates.py: every number and date in the message must be
  // in the source data (the total, the line count, each amount due, each days-overdue figure,
  // digits in the customer and sender names and invoice numbers; the statement date and due dates).
  const AR = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9", "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4", "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9", "٫": ".", "٬": "," };
  const latin = (s) => s.replace(/[٠-٩۰-۹٫٬]/g, (c) => AR[c]);
  const norm = (tok) => {
    let s = tok.replace(/,/g, "");
    if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, "");
    s = s.replace(/^0+(?=\d)/, "");
    return s === "" ? "0" : s;
  };
  const iso = (y, m, d) => {
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d ? dt.toISOString().slice(0, 10) : null;
  };
  function numbersIn(text) {
    let s = latin(text);
    const dates = [];
    s = s.replace(/(^|[^\d/])(\d{1,2})\/(\d{1,2})\/(\d{4})(?![\d/])/g, (m, pre, d, mo, y) => {
      dates.push(iso(+y, +mo, +d) || m.slice(pre.length));
      return pre + " ";
    });
    s = s.replace(/(^|\D)(\d{4})-(\d{1,2})-(\d{1,2})(?!\d)/g, (m, pre, y, mo, d) => {
      dates.push(iso(+y, +mo, +d) || m.slice(pre.length));
      return pre + " ";
    });
    const nums = (s.match(/\d+(?:,\d{3})*(?:\.\d+)?|\d+/g) || []).map(norm);
    return { dates, nums };
  }
  function allowed(p, customerName, senderName) {
    const dates = new Set([p.as_of].concat(p.invoices.map((l) => l.due_date)));
    const nums = new Set([norm(String(p.total_due || p.total)), String(p.invoices.length)]);
    p.invoices.forEach((l) => {
      nums.add(norm(String(l.amount_due)));
      if (l.days_overdue > 0) nums.add(String(l.days_overdue));
    });
    [customerName, senderName].concat(p.invoices.map((l) => l.number)).forEach((src) => {
      const r = numbersIn(src || "");
      r.nums.forEach((n) => nums.add(n));
      r.dates.forEach((d) => /^\d{4}-/.test(d) && dates.add(d));
      (latin(src || "").match(/\d+/g) || []).forEach((n) => nums.add(norm(n)));
    });
    return { dates, nums };
  }
  /** The problems the API's fidelity check would report for this text ("number 23890.22"). */
  SQ.fidelity = (text, action) => {
    const p = action.payload;
    const ok = allowed(p, action.customer_name, SQ.data.me.owner.org.sender_name);
    const r = numbersIn(text.split(p.reply_url || "\u0000").join(" "));
    const bad = [];
    r.dates.forEach((d) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) bad.push("invalid date " + d);
      else if (!ok.dates.has(d)) bad.push("date " + d.slice(8, 10) + "/" + d.slice(5, 7) + "/" + d.slice(0, 4));
    });
    r.nums.forEach((n) => {
      if (!ok.nums.has(n)) bad.push("number " + n);
    });
    return Array.from(new Set(bad));
  };

  /* ---------------------------------------------------------------- actions on drafts */
  const find = (id) => SQ.S.actions.find((a) => a.id === id);
  /** Approve: the real API's answer for a draft approved at this hour is "scheduled for the
   *  next sending window" (dispatch.scheduled, not_before = the planned send time). */
  SQ.approve = (ids) => {
    const done = [];
    ids.forEach((id) => {
      const a = find(id);
      if (!a || a.status !== "awaiting_approval") return;
      a.status = "approved";
      a.not_before = a.payload.planned_send_at;
      a.approved_at = new Date(SQ.nowMs()).toISOString();
      done.push({ id, not_before: a.not_before });
    });
    return { approved: done.map((d) => d.id), refused: [], dispatch: { sent: [], failed: [], scheduled: done, skipped: [] } };
  };
  /** Demo only: jump to the sending window. The mail server "accepts" each approved message
   *  at its planned time; nothing is really sent. */
  SQ.sendScheduled = () => {
    const sent = [];
    SQ.S.actions.forEach((a, i) => {
      if (a.status === "approved") {
        a.status = "sent";
        const at = new Date(Date.parse(a.not_before || a.payload.planned_send_at) + (i + 1) * 1700);
        a.receipt = { at: at.toISOString(), detail: "accepted" };
        a.not_before = null;
        sent.push(a);
        SQ.S.sentIds.push(a.id);
      }
    });
    return sent;
  };
  SQ.skip = (ids, reason) => {
    ids.forEach((id) => {
      const a = find(id);
      if (a && a.status === "awaiting_approval") {
        a.status = "rejected";
        a.reason = reason;
      }
    });
    SQ.S.ui.selected = SQ.S.ui.selected.filter((x) => ids.indexOf(x) < 0);
  };
  SQ.saveEdit = (id, subject, body) => {
    const a = find(id);
    const problems = SQ.fidelity((subject || "") + "\n" + body, a);
    if (problems.length) {
      const sample = SQ.data.edit_refused[SQ.locale] || SQ.data.edit_refused.en;
      return {
        ok: false,
        problems,
        body: { detail: "The edited message mentions numbers or dates that are not in the ledger: " + problems.join("; ") + ". Fix them or undo the edit.", code: sample.body.code, problems },
      };
    }
    a.payload.subject = subject;
    a.payload.body = body;
    a.payload.edited = true;
    return { ok: true };
  };

  /** The customer's reply (recorded through the real reply link on this data) arrives. */
  SQ.replyArrives = () => {
    if (SQ.S.replyArrived) return false;
    SQ.S.replyArrived = true;
    SQ.S.replies = SQ.clone(SQ.data.after_reply.replies);
    return true;
  };
  SQ.markHandled = (id) => {
    const r = SQ.S.replies.find((x) => x.id === id);
    if (r) {
      r.status = "handled";
      r.handled_at = new Date(SQ.nowMs()).toISOString();
      r.handled_by = SQ.me().user.id;
    }
  };

  /** A customer as the screens see it: after the reply, 14096 has its promise recorded. */
  SQ.customerDetail = (id) => {
    const after = SQ.data.after_reply.customer;
    if (SQ.S.replyArrived && after.id === id) return after;
    return SQ.data.customer_details[id] || null;
  };
  SQ.customerRisk = (id) => {
    const after = SQ.data.after_reply.risk;
    if (SQ.S.replyArrived && after.customer_id === id) return after;
    return SQ.data.customer_risk[id] || null;
  };
  SQ.customerRows = () =>
    SQ.data.customers.map((c) => {
      const row = { id: c[0], name: c[1], overdue_amount: c[2], amount_due: c[3], open_invoices: c[4], risk: c[5], risk_reason: "Overdue by up to " + c[6] + " days.", risk_reason_msg: { code: "riskwhy.overdue", params: { days: c[6] } }, email: c[7], language: c[8], currency: c[9], last_contact_at: null, open_promise: null };
      const sent = SQ.S.actions.find((a) => a.target === row.id && a.status === "sent");
      if (sent) row.last_contact_at = sent.receipt.at;
      if (SQ.S.replyArrived && SQ.data.after_reply.customer.id === row.id) row.open_promise = SQ.data.after_reply.customer.open_promise;
      return row;
    });
})();
