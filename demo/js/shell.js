/* Saqia interactive demo: the app shell (components/AppShell.tsx): the sidebar on
 * desktop, the top bar and five-tab bar on phones, the account menu, and the language
 * picker (two of the product's 28 languages are in this demo). */
(function () {
  "use strict";
  const SQ = window.SQ;
  const h = SQ.h;

  const NAV = [
    ["/", "today", true], ["/runs", "runs", true], ["/customers", "customers", true], ["/replies", "replies", true], ["/assistant", "assistant", true],
    ["/cash", "cash", false], ["/cheques", "cheques", false], ["/activity", "activity", false], ["/results", "results", false], ["/settings", "settings", false],
  ];
  const ICON = {
    today: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    runs: '<path d="M5 12h3l2-5 4 10 2-5h3"/>',
    customers: '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5"/><path d="M15.5 6.2a3 3 0 0 1 0 5.6M17.5 14.8c1.5.6 2.5 2 3 4.2"/>',
    replies: '<path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5V16.5h0a2 2 0 0 1-2-2z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/>',
    cash: '<path d="M4 19.5h16"/><path d="M5 15l4-4 3 3 6-7"/><path d="M15 7h3v3"/>',
    assistant: '<path d="M12 3.5l1.6 4.2 4.4 1.6-4.4 1.6L12 15.1l-1.6-4.2L6 9.3l4.4-1.6z"/><path d="M18 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    cheques: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 14.5h5M14.5 14.5h3.5M6 10h3"/>',
    activity: '<path d="M5 6h14M5 12h14M5 18h9"/>',
    results: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path stroke-width="1.5" d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
  };
  const icon = (name) => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("width", "22");
    s.setAttribute("height", "22");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("focusable", "false");
    s.innerHTML = '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICON[name] + "</g>";
    return s;
  };
  const isActive = (path, href) => (href === "/" ? path === "/" : path === href || path.indexOf(href + "/") === 0);
  const GLOBE = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5S9.6 5.8 12 3.5z"/></g></svg>';

  /** The language picker, with the two languages this demo carries. */
  function LanguageSelector(compact) {
    const tc = SQ.t("common");
    const names = { en: "English", ar: "العربية" };
    const listId = SQ.uid("lang");
    const wrap = h("div.lang" + (compact ? ".lang-compact" : ""));
    const trig = h("button.lang-trigger", { type: "button", "aria-haspopup": "listbox", "aria-expanded": "false", "aria-controls": listId, "aria-label": tc("language.current", { name: names[SQ.locale] }), "data-tour": compact ? "lang-compact" : "lang" });
    trig.innerHTML = GLOBE;
    trig.appendChild(h("span.lang-current", compact ? h("span.lang-code", SQ.locale.toUpperCase()) : names[SQ.locale]));
    const list = h("ul.lang-panel", { id: listId, role: "listbox", "aria-label": tc("language.choose"), hidden: true },
      ["en", "ar"].map((l) =>
        h("li", { role: "option", "aria-selected": String(l === SQ.locale), tabindex: "0", lang: l, dir: l === "ar" ? "rtl" : "ltr",
          onclick: () => SQ.setLocale(l),
          onkeydown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              SQ.setLocale(l);
            }
            if (e.key === "Escape") close(true);
          } }, names[l], l === SQ.locale ? h("span.lang-check", { "aria-hidden": "true" }, "✓") : null)),
      h("li.lang-note", { role: "presentation" }, SQ.T("langNote")));
    const close = (focus) => {
      list.hidden = true;
      trig.setAttribute("aria-expanded", "false");
      if (focus) trig.focus();
    };
    trig.addEventListener("click", () => {
      const open = list.hidden;
      list.hidden = !open;
      trig.setAttribute("aria-expanded", String(open));
      if (open) {
        const sel = list.querySelector('[aria-selected="true"]');
        sel && sel.focus();
      }
    });
    document.addEventListener("mousedown", (e) => {
      if (!wrap.contains(e.target)) close(false);
    });
    wrap.appendChild(trig);
    wrap.appendChild(list);
    return wrap;
  }

  function UserMenu(compact) {
    const me = SQ.me();
    const t = SQ.t("shell");
    const role = SQ.roleLabel(me.role);
    const initials = me.user.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
    const wrap = h("div.sh-userMenu");
    const menuId = SQ.uid("menu");
    const btn = h("button" + (compact ? ".sh-avatarButton" : ".sh-userButton"), { type: "button", "aria-haspopup": "menu", "aria-expanded": "false", "aria-controls": menuId, "aria-label": t("account", { name: me.user.name, role }), "data-tour": compact ? "user-compact" : "user" },
      h("span.sh-avatar", { "aria-hidden": "true" }, initials),
      compact ? null : h("span.sh-userText", h("span.sh-userName", me.user.name), h("span.sh-userRole", role)));
    const link = (href, label) => h("a.sh-menuItem", { role: "menuitem", href: "#" + href, onclick: () => close() }, label);
    const menu = h("div.sh-menu", { id: menuId, role: "menu", hidden: true, "data-compact": compact ? "" : undefined },
      h("div.sh-menuHeader", h("strong", me.user.name), h("span", me.user.email), h("span", t("roleAt", { role, org: me.org.name }))),
      link("/cash", t("nav.cash")), link("/results", t("nav.results")), link("/cheques", t("nav.cheques")), link("/activity", t("nav.activity")), link("/settings", t("nav.settings")));
    const close = () => {
      menu.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    };
    btn.addEventListener("click", () => {
      menu.hidden = !menu.hidden;
      btn.setAttribute("aria-expanded", String(!menu.hidden));
      if (!menu.hidden) menu.querySelector("a").focus();
    });
    menu.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        close();
        btn.focus();
      }
    });
    document.addEventListener("mousedown", (e) => {
      if (!wrap.contains(e.target)) close();
    });
    wrap.appendChild(btn);
    wrap.appendChild(menu);
    return wrap;
  }

  SQ.Shell = (page) => {
    const t = SQ.t("shell");
    const path = SQ.route().path;
    const me = SQ.me();
    const brand = () => h("a.sh-brand", { href: "#/" }, h("span.sh-brandMark", { "aria-hidden": "true" }, "س"), h("span", "Saqia"));
    const navList = h("ul.sh-navList", NAV.map(([href, name]) =>
      h("li", h("a.sh-navItem", { href: "#" + href, "aria-current": isActive(path, href) ? "page" : undefined, "data-tour": "nav-" + name }, icon(name), h("span.sh-navLabel", t("nav." + name))))));
    const sidebar = h("aside.sh-sidebar", { "aria-label": t("sidebarLabel") },
      h("div.sh-sidebarInner", brand(), h("div.sh-orgName", { title: me.org.name }, me.org.name), h("nav", { "aria-label": t("primaryNav") }, navList),
        h("div.sh-sidebarFoot", LanguageSelector(false), UserMenu(false))));
    const top = h("header.sh-topbar",
      h("a.sh-brand", { href: "#/" }, h("span.sh-brandMark", { "aria-hidden": "true" }, "س"), h("span", me.org.name)),
      h("div.sh-topActions", LanguageSelector(true), UserMenu(true)));
    const tabbar = h("nav.sh-tabbar", { "aria-label": t("primaryNav") }, NAV.filter((n) => n[2]).map(([href, name]) =>
      h("a.sh-tab", { href: "#" + href, "aria-current": isActive(path, href) ? "page" : undefined, "data-tour": "tab-" + name }, icon(name), h("span", t("nav." + name)))));
    return h("div.sh-shell", h("a.skipLink", { href: "#main", onclick: (e) => {
      e.preventDefault();
      document.getElementById("main").focus();
    } }, t("skipToContent")), sidebar, top, h("main#main.sh-main", { tabindex: "-1" }, page), tabbar);
  };
})();
