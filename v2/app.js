(function () {
  "use strict";

  var KEY = "cc-mockup-demo-v2";
  var MARKS = "cc-mockup-v2-marks";
  var S;
  var T = window.DEMO.today;

  // Screen state that is not demo data
  var openPermit = null;
  var pFilter = "all";
  var unitFilter = "All";
  var pending = null;

  function fresh() { return JSON.parse(JSON.stringify(window.DEMO)); }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { S = JSON.parse(raw); return; }
    } catch (e) { /* storage blocked, use demo data */ }
    S = fresh();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } }

  // Helpers
  var TODAY = new Date(T + "T12:00:00");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function d(s) { return new Date(s + "T12:00:00"); }
  function fmt(s) { return s ? d(s).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""; }
  function fmtLong(s) { return d(s).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }); }
  function fmtDay(s) { return d(s).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }); }
  function daysSince(s) { return Math.round((TODAY - d(s)) / 86400000); }
  function ago(s) { var n = daysSince(s); return n === 0 ? "today" : n === 1 ? "yesterday" : n < 0 ? "in " + (-n) + " days" : n + " days ago"; }
  function money(n) { return n == null ? "" : "$" + Number(n).toLocaleString("en-US"); }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function contact(id) { return find(S.contacts, id); }
  function project(id) { return find(S.projects, id); }
  function proposal(id) { return find(S.proposals, id); }
  function nowTime() { return new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); }
  function current(p) { return p.versions[p.versions.length - 1]; }
  function clientName(id) { var c = contact(id); return c ? (c.company ? c.company + " (" + c.name + ")" : c.name) : "No client yet"; }
  function tel(phone) { return phone ? '<a href="tel:' + esc(phone.replace(/[^0-9+]/g, "")) + '">' + esc(phone) + "</a>" : ""; }
  function mail(email) { return email ? '<a href="mailto:' + esc(email) + '">' + esc(email) + "</a>" : ""; }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }

  // Change markers, hidden until "Show what changed" is on
  function W() { return ' <span class="chg wf">Workflow</span>'; }
  function N() { return ' <span class="chg nx">New in v2</span>'; }

  var OUT = ["Draft", "Sent", "Negotiating", "Client approved"];
  var WAITING = ["Sent", "Contract sent"];
  var CLOSED = ["Declined", "Expired", "Withdrawn"];
  function statusPill(s) {
    var cls = { "Contract signed": "green", "Signed": "green", "Selected": "green", "Approved": "green", "Issued": "green", "Active": "green", "On Track": "green",
      "Client approved": "blue", "In Review": "blue", "Received": "blue", "Inspections": "blue", "Negotiating": "amber", "Watch": "amber",
      "Sent": "amber", "Contract sent": "amber", "Waiting for signature": "amber", "Requested": "", "Draft": "",
      "Declined": "red", "Expired": "red", "Withdrawn": "red", "At Risk": "red", "Not selected": "" }[s] || "";
    return '<span class="pill ' + cls + '">' + esc(s) + "</span>";
  }

  // Derived facts used on several screens
  function waitingSince(p) { return p.status === "Contract sent" ? (p.contractSentDate || p.sentDate) : (current(p).date || p.sentDate); }
  function signedCO(p) { return p.changeOrders.filter(function (c) { return c.status === "Signed"; }).reduce(function (a, c) { return a + c.amount; }, 0); }
  function pendingCOs(p) { return p.changeOrders.filter(function (c) { return c.status !== "Signed"; }); }
  function runningTotal(p) { return p.contractAmount + signedCO(p); }
  function tradesOf(p) { var t = []; p.bids.forEach(function (b) { if (t.indexOf(b.trade) === -1) t.push(b.trade); }); return t; }
  function bidsFor(p, tr) { return p.bids.filter(function (b) { return b.trade === tr; }); }
  function picked(p, tr) { return bidsFor(p, tr).some(function (b) { return b.status === "Selected"; }); }
  function toPick(p) { return tradesOf(p).filter(function (tr) { return !picked(p, tr) && bidsFor(p, tr).some(function (b) { return b.status === "Received"; }); }); }
  function permitsOf(p) { return S.permits.filter(function (x) { return x.projectId === p.id; }); }
  function isOld(x) { return !x.notes.length || daysSince(x.notes[0].date) > 14; }
  function doneToday(x) { return !!x.notes.length && x.notes[0].date === T; }
  function upcoming(list) {
    return list.filter(function (x) { return x.nextInspection && x.nextInspection.date >= T; })
      .sort(function (a, b) { return a.nextInspection.date < b.nextInspection.date ? -1 : 1; });
  }

  var ICON = {
    clip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="m9 15 2 2 4-4"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 6h10M11 12h10M11 18h10"/><path d="m3 6 1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><path d="M12 11v6M9 14h6"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>',
    award: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.5 13 17 22l-5-3-5 3 1.5-9"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 21v-1a5 5 0 0 1 10 0v1"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9z"/><path d="M15 3v6h6"/></svg>'
  };

  // Main page
  function tile(icon, title, desc, href, changed) {
    if (!href) {
      return '<div class="tile off" title="Not part of this mockup"><div class="ic">' + ICON[icon] + "</div><div><b>" + esc(title) + "</b><span>" + esc(desc) + "</span></div></div>";
    }
    return '<a class="tile" href="' + href + '"><div class="ic">' + ICON[icon] + "</div><div><b>" + esc(title) + "</b><span>" + esc(desc) + "</span></div>" + (changed ? '<span class="chg wf tile-chg">Workflow</span>' : "") + "</a>";
  }

  function attention() {
    var sig = [], follow = [], pick = [], notes = [], soon = [];
    S.projects.forEach(function (p) {
      pendingCOs(p).forEach(function (c) {
        sig.push({ t: "Change order " + c.n + ": " + c.what, w: p.name + " · +" + money(c.amount), when: "since " + fmt(c.date), warn: daysSince(c.date) > 7, href: "#project-" + p.id, sec: "sec-co" });
      });
      var tp = toPick(p);
      if (tp.length) pick.push({ t: p.name, w: "Bids are in for " + tp.join(", "), when: plural(tp.length, "trade", "trades"), href: "#project-" + p.id, sec: "sec-team" });
    });
    S.proposals.forEach(function (p) {
      if (WAITING.indexOf(p.status) === -1) return;
      var n = daysSince(waitingSince(p));
      var row = { t: p.name, w: (p.status === "Contract sent" ? "Contract out for signature" : "Proposal sent") + " · " + clientName(p.clientId), when: n + (n === 1 ? " day" : " days"), warn: n > 7, href: "#proposal-" + p.id };
      if (n > 7) follow.push(row); else if (p.status === "Contract sent") sig.push(row);
    });
    S.permits.forEach(function (x) {
      if (!isOld(x)) return;
      notes.push({ t: x.address + " · " + x.type, w: x.notes.length ? "Last note: " + x.notes[0].text : "No notes on this permit yet", when: x.notes.length ? fmt(x.notes[0].date) : "Never", warn: true, href: "#permits", go: x.id });
    });
    upcoming(S.permits).forEach(function (x) {
      if (daysSince(x.nextInspection.date) < -14) return;
      soon.push({ t: x.nextInspection.what + " inspection", w: x.address + " · " + x.number, when: fmtLong(x.nextInspection.date), href: "#permits", go: x.id });
    });
    S.deals.forEach(function (dl) {
      if (dl.proposalId || daysSince(dl.due) < -7) return;
      soon.push({ t: dl.next + ": " + dl.name, w: "Deal · " + dl.address, when: "due " + fmtLong(dl.due), href: "#deals" });
    });
    return [
      { title: "Waiting on a signature", items: sig },
      { title: "Follow up with the client", items: follow },
      { title: "Ready for Camille's pick", items: pick },
      { title: "Permit notes over 2 weeks old", items: notes },
      { title: "Coming up", items: soon }
    ];
  }

  function attRow(r) {
    return '<a class="att" href="' + r.href + '"' + (r.sec ? ' data-sec="' + r.sec + '"' : "") + (r.go ? ' data-goto="' + r.go + '"' : "") + "><span><b>" + esc(r.t) + "</b><small>" + esc(r.w) + '</small></span><span class="when' + (r.warn ? " warn" : "") + '">' + esc(r.when) + "</span></a>";
  }

  function unitChips() {
    return '<div class="fchips" role="group" aria-label="Business unit">' + ["All", "EDP", "MIC", "MTB"].map(function (u) {
      return '<button type="button" data-action="unit" data-u="' + u + '" aria-pressed="' + (unitFilter === u) + '">' + u + "</button>";
    }).join("") + "</div>";
  }

  function projectTable() {
    var list = S.projects.filter(function (p) { return unitFilter === "All" || p.unit === unitFilter; });
    if (!list.length) return '<p class="muted">No projects in ' + esc(unitFilter) + ".</p>";
    return '<div class="ptable"><div class="prow hd"><span>Project</span><span>Health</span><span>Latest update</span><span class="num">Contract total</span></div>' +
      list.map(function (p) {
        var open = [];
        var co = pendingCOs(p).length; if (co) open.push(plural(co, "change order", "change orders") + " to sign");
        var tp = toPick(p).length; if (tp) open.push(plural(tp, "trade", "trades") + " to pick");
        var old = permitsOf(p).filter(isOld).length; if (old) open.push(plural(old, "old permit note", "old permit notes"));
        return '<a class="prow" href="#project-' + p.id + '"><span><b>' + esc(p.name) + '</b><span class="s">' + esc(p.unit) + " · " + esc(p.phase) + "</span></span>" +
          "<span>" + statusPill(p.health) + '</span><span class="up-c"><span class="up">' + esc(p.detailed) + "</span>" + (open.length ? '<span class="ochips">' + open.map(function (o) { return "<span>" + esc(o) + "</span>"; }).join("") + "</span>" : "") + "</span>" +
          '<span class="num"><span class="lbl">Contract total </span>' + money(runningTotal(p)) + "</span></a>";
      }).join("") + "</div>";
  }

  function home() {
    var openDeals = S.deals.filter(function (x) { return !x.proposalId; }).length;
    var withClient = S.proposals.filter(function (p) { return OUT.indexOf(p.status) > -1; }).length;
    var contractOut = S.proposals.filter(function (p) { return p.status === "Contract sent"; }).length;
    var active = S.projects.filter(function (p) { return p.status === "Active"; }).length;
    function box(href, sec, n, label) { return '<a class="score" href="' + href + '"' + (sec ? ' data-sec="' + sec + '"' : "") + "><b>" + n + "</b><span>" + label + "</span></a>"; }
    var groups = attention().filter(function (g) { return g.items.length; });

    return '<h1 class="page-title">Project Command Center</h1><p class="today-line">' + fmtDay(T) + "</p>" +
      '<section class="panel"><div class="panel-label">Where everything stands' + N() + '</div><div class="pipe">' +
      box("#deals", "", openDeals, "Deals") + '<i aria-hidden="true">›</i>' +
      box("#proposals", "st-out", withClient, "Proposals with clients") + '<i aria-hidden="true">›</i>' +
      box("#proposals", "st-contract", contractOut, "Contracts out for signature") + '<i aria-hidden="true">›</i>' +
      box("#projects", "", active, "Active projects") + "</div></section>" +
      '<section class="panel"><div class="panel-label">Needs attention' + N() + '</div><p class="panel-sub">Everything waiting on someone, in one place. Each line opens the right page.</p>' +
      (groups.length ? '<div class="att-grid">' + groups.map(function (g) {
        return '<div class="att-g"><h3>' + esc(g.title) + ' <span class="n">' + g.items.length + "</span></h3>" + g.items.map(attRow).join("") + "</div>";
      }).join("") + "</div>" : '<p class="muted" style="text-align:center">Nothing waiting.</p>') + "</section>" +
      '<section class="card"><div class="row between" style="margin-bottom:10px"><h2 style="margin:0">Projects at a glance' + N() + "</h2>" + unitChips() + "</div>" + projectTable() + "</section>" +
      '<h2 class="ask">What would you like to <span class="script">view</span> or <span class="script">do</span>?</h2>' +
      '<section class="panel"><div class="panel-label">Execute</div><div class="tiles">' +
      tile("clip", "Daily Permit & Inspection Check-In", "Latest note on every permit, add today's update", "#permits", true) +
      tile("send", "Submit Permit & Inspection Requests", "Request permits and inspections", null) +
      tile("list", "To-Do List", "See, add and check off open to-dos", null) +
      tile("chat", "Communications", "Calls, meetings, and follow-up items", null) +
      "</div></section>" +
      '<section class="panel"><div class="panel-label">Create or Update</div><div class="tiles">' +
      tile("doc", "Deals & Proposals", "Deals, proposal versions, signatures, and converting to a project", "#proposals", true) +
      tile("folder", "Projects", "Change orders, trade contractors, bids and contacts on each project", "#projects", true) +
      "</div></section>" +
      '<section class="panel"><div class="panel-label">View</div><div class="tiles">' +
      tile("cal", "Calendar", "Deliveries, inspections and meetings", null) +
      tile("award", "Weekly Wins", "Weekly wins across all projects", null) +
      tile("user", "Contacts", "Client contacts, titles, phone numbers", null) +
      tile("note", "Bulletin Board", "Notes and announcements for the team", null) +
      "</div></section>" +
      '<div class="full-dev">FULL DEVELOPMENT PROJECTS</div>';
  }

  // Deals & Proposals
  function nextAction(p) {
    if (p.status === "Draft") return '<button class="btn sm" data-action="mark-sent" data-id="' + p.id + '">Mark sent</button>';
    if (p.status === "Sent" || p.status === "Negotiating") return '<button class="btn sm ghost" data-action="approve" data-id="' + p.id + '">Client approved</button>';
    if (p.status === "Client approved") return '<button class="btn sm" data-action="send-contract" data-id="' + p.id + '">Send contract</button>';
    if (p.status === "Contract sent") return '<button class="btn sm gold" data-action="sign-contract" data-id="' + p.id + '">Mark signed (demo)</button>';
    if (p.projectId) return '<a class="btn sm ghost" href="#project-' + p.projectId + '">Open project</a>';
    return "";
  }

  function proposalRow(p) {
    var v = current(p);
    var right = "";
    if (WAITING.indexOf(p.status) > -1) {
      var n = daysSince(waitingSince(p));
      right = n > 7 ? '<span class="pill amber">Follow up: ' + n + " days</span>" : '<span class="muted small">' + (n === 0 ? "sent today" : n + (n === 1 ? " day" : " days")) + "</span>";
    }
    right += statusPill(p.status) + nextAction(p);
    return '<div class="item"><div><div class="t"><a href="#proposal-' + p.id + '">' + esc(p.name) + '</a></div><div class="m">Proposal #' + p.number + " · v" + v.v + " · " + esc(clientName(p.clientId)) + " · " + money(v.amount) + '</div></div><div class="r">' + right + "</div></div>";
  }

  function pipelineView() {
    var deals = S.deals.filter(function (x) { return !x.proposalId; });
    var byWait = function (a, b) { return daysSince(waitingSince(b)) - daysSince(waitingSince(a)); };
    var out = S.proposals.filter(function (p) { return OUT.indexOf(p.status) > -1; }).sort(byWait);
    var contract = S.proposals.filter(function (p) { return p.status === "Contract sent"; }).sort(byWait);
    var signed = S.proposals.filter(function (p) { return p.status === "Contract signed"; });
    var closed = S.proposals.filter(function (p) { return CLOSED.indexOf(p.status) > -1; });
    function stageBtn(to, n, label) { return '<button type="button" data-action="jump" data-to="' + to + '"><b>' + n + "</b><span>" + label + "</span></button>"; }
    function stage(id, title, note, rows, empty) {
      return '<section class="card stage" id="' + id + '"><h2>' + title + ' <span class="count">' + rows.length + '</span></h2><p class="muted small" style="margin-top:-4px">' + note + '</p><div class="list">' + (rows.length ? rows.join("") : '<p class="muted small" style="margin:0">' + empty + "</p>") + "</div></section>";
    }

    var h = '<a class="back" href="#home">← Main Page</a><div class="row between"><h1 class="screen">Deals &amp; Proposals</h1><span class="btn" title="Same as today" style="opacity:.5">+ Add New Proposal</span></div>' +
      '<p class="sub">Everything from the first conversation to the signed contract, in order. Each row has its next step on it.</p>' +
      '<div class="stages">' + stageBtn("st-deals", deals.length, "Deals") + stageBtn("st-out", out.length, "With the client") + stageBtn("st-contract", contract.length, "Contract out") + stageBtn("st-signed", signed.length, "Signed, project created") + "</div>" + '<p class="small chg-line">' + N() + " One page in stage order, with the next step on each row.</p>" +
      '<details class="logform"><summary>+ Log a proposal that was sent outside the Command Center' + W() + '</summary><div class="body">' +
      '<p class="muted small" style="margin-top:0">For custom proposals and contracts sent by hand in SignWell or by email. Takes a minute and keeps the list complete.</p>' +
      '<form data-form="log"><div class="fgrid">' +
      '<div class="full"><label class="f" for="lg-name">Proposal name</label><input type="text" id="lg-name" name="name" required placeholder="e.g. Maple St Cafe - Durham"></div>' +
      '<div><label class="f" for="lg-client">Client</label><select id="lg-client" name="client">' + S.contacts.filter(function (c) { return c.role === "Client"; }).map(function (c) { return '<option value="' + c.id + '">' + esc(c.company || c.name) + "</option>"; }).join("") + "</select></div>" +
      '<div><label class="f" for="lg-amt">Amount</label><input type="number" id="lg-amt" name="amount" min="0" step="100" placeholder="0"></div>' +
      '<div><label class="f" for="lg-date">Date sent</label><input type="date" id="lg-date" name="date" value="' + T + '"></div>' +
      '<div><label class="f" for="lg-how">Sent how</label><select id="lg-how" name="how"><option>By hand in SignWell</option><option>By email</option></select></div>' +
      '<div class="full"><label class="f" for="lg-pdf">Proposal PDF</label><input type="text" id="lg-pdf" name="pdf" placeholder="Upload the PDF (not active in the mockup)" disabled></div>' +
      '</div><div class="row" style="margin-top:12px"><button class="btn" type="submit">Add to Proposals</button></div></form></div></details>';

    h += stage("st-deals", "Deals", "Not a proposal yet. Turn a deal into a proposal so the client and address carry over.", deals.map(function (dl) {
      return '<div class="item"><div><div class="t">' + esc(dl.name) + '</div><div class="m">' + esc(dl.unit) + " · " + esc(dl.address) + '</div><div class="m">Next: ' + esc(dl.next) + " · due " + fmt(dl.due) + '</div></div><div class="r"><span class="pill">' + esc(dl.stage) + '</span><button class="btn sm" data-action="deal-to-proposal" data-id="' + dl.id + '">Turn into proposal</button></div></div>';
    }), "No open deals.");
    h += stage("st-out", "With the client" + W(), "Proposals sent and waiting for the client, oldest first. Anything over 7 days is marked for a follow-up.", out.map(proposalRow), "Nothing with clients right now.");
    h += stage("st-contract", "Contract out for signature" + W(), "Signed by the client and Camille, then the project is created.", contract.map(proposalRow), "No contracts out.");
    h += stage("st-signed", "Signed, project created", "Each one opens its project.", signed.map(proposalRow), "None yet.");
    if (closed.length) h += '<details class="sec" id="st-closed"><summary><span>Declined and closed <span class="count">' + closed.length + '</span></span></summary><div class="body"><div class="list">' + closed.map(proposalRow).join("") + "</div></div></details>";
    return h;
  }

  function proposalDetail(id) {
    var p = proposal(id);
    if (!p) return notFound();
    var v = current(p), c = contact(p.clientId);
    var order = ["Sent", "Client approved", "Contract sent", "Contract signed", "Project created"];
    var reached = p.status === "Contract signed" ? (p.projectId ? 5 : 4) : p.status === "Contract sent" ? 3 : p.status === "Client approved" ? 2 : (p.status === "Sent" || p.status === "Negotiating") ? 1 : p.status === "Draft" ? 0 : -1;
    var dates = [p.sentDate, p.approvedDate || (reached > 1 ? p.contractSentDate : ""), p.contractSentDate, p.signedDate, p.signedDate];
    var steps = order.map(function (s, i) {
      var cls = i < reached ? "done" : i === reached ? "now" : "";
      var label = s === "Sent" && p.status === "Negotiating" ? "Sent, negotiating" : s;
      return '<li class="' + cls + '"><span class="dot">' + (i < reached ? "✓" : i + 1) + "</span><div><b>" + esc(label) + "</b>" + (i < reached && dates[i] ? ' <span class="when">' + fmt(dates[i]) + "</span>" : "") + "</div></li>";
    }).join("");

    var action = "";
    if (p.status === "Draft") action = '<button class="btn" data-action="mark-sent" data-id="' + p.id + '">Mark proposal sent</button>';
    else if (p.status === "Sent" || p.status === "Negotiating") action = '<button class="btn" data-action="approve" data-id="' + p.id + '">Mark client approved</button>';
    else if (p.status === "Client approved") action = '<button class="btn" data-action="send-contract" data-id="' + p.id + '">Send contract for signature</button>';
    else if (p.status === "Contract sent") action = '<button class="btn gold" data-action="sign-contract" data-id="' + p.id + '">Mark contract signed (demo)</button>';
    else if (p.projectId) action = '<a class="btn" href="#project-' + p.projectId + '">Open the project</a>';

    var versions = p.versions.slice().reverse().map(function (x, i) {
      return "<tr><td><b>v" + x.v + "</b>" + (i === 0 ? ' <span class="pill navy">Current</span>' : "") + "</td><td>" + fmt(x.date) + "</td><td>" + esc(x.note) + '</td><td class="num">' + money(x.amount) + "</td></tr>";
    }).join("");

    return '<a class="back" href="#proposals">← Deals &amp; Proposals</a><div class="eyebrow">Proposal</div>' +
      '<h1 class="screen">' + esc(p.name) + "</h1>" +
      '<p class="sub">Proposal #' + p.number + " · " + statusPill(p.status) + " · " + esc(clientName(p.clientId)) + " · " + esc(p.address) + "</p>" +
      '<div class="card hl"><h2>Signing and next step' + W() + '</h2><ol class="steps">' + steps + "</ol>" +
      '<p class="small" style="margin:0 0 6px"><b>Who signs the proposal:</b> the client. <span class="ask-tag">Camille too? To confirm</span></p>' +
      '<p class="small" style="margin:0 0 6px"><b>Who signs the contract:</b> the client and Camille.</p>' +
      '<p class="small" style="margin:0 0 12px"><span class="ask-tag">To confirm</span> One document or two: a proposal first, then a separate contract.</p>' +
      '<div class="row">' + action + "</div>" +
      (p.status === "Contract sent" ? '<p class="muted small" style="margin:10px 0 0">When the contract is signed: the project is created from this proposal, Rose C gets an email that setup can start, and the signed PDF is saved in the project folder.</p>' : "") +
      "</div>" +
      '<div class="card"><h2>Proposal information</h2><dl class="info">' +
      "<div><dt>Client</dt><dd>" + esc(c ? c.name : "") + "</dd></div>" +
      "<div><dt>Contact</dt><dd>" + (c ? tel(c.phone) + " · " + mail(c.email) : "") + "</dd></div>" +
      "<div><dt>Property</dt><dd>" + esc(p.address) + "</dd></div>" +
      "<div><dt>Business unit</dt><dd>" + esc(p.unit) + "</dd></div>" +
      "<div><dt>Current amount (v" + v.v + ")</dt><dd>" + money(v.amount) + "</dd></div>" +
      "<div><dt>Type</dt><dd>" + esc(p.kind) + "</dd></div>" +
      '<div style="grid-column:1/-1"><dt>Scope</dt><dd>' + esc(p.scope) + "</dd></div></dl></div>" +
      '<div class="card"><h2>Versions' + W() + '</h2><p class="muted small" style="margin-top:-4px">Every back-and-forth with the client is kept, newest first.</p><div class="tw"><table><thead><tr><th>Version</th><th>Date</th><th>What changed</th><th class="num">Amount</th></tr></thead><tbody>' + versions + "</tbody></table></div>" +
      (OUT.indexOf(p.status) > -1 || p.status === "Contract sent" ? '<details class="more"><summary>+ Add a version</summary><form data-form="version" data-id="' + p.id + '" class="row" style="margin-top:10px"><div class="grow"><label class="f" for="vn-note">What changed</label><input type="text" id="vn-note" name="note" required placeholder="e.g. Added utility letter"></div><div style="width:140px"><label class="f" for="vn-amt">New amount</label><input type="number" id="vn-amt" name="amount" min="0" step="100" required></div><button class="btn sm ghost" type="submit" style="align-self:flex-end;margin-bottom:4px">Add version</button></form></details>' : "") +
      "</div>";
  }

  // Projects
  function projectsView() {
    return '<a class="back" href="#home">← Main Page</a><div class="row between"><h1 class="screen">Projects</h1><span class="btn" style="opacity:.5" title="Same as today">+ Add New Project</span></div>' +
      '<p class="sub">Every project with its health, latest update and what is open on it. Select one to open it.</p>' +
      '<div class="row between" style="margin-bottom:10px"><span class="small muted">' + plural(S.projects.length, "project", "projects") + N() + "</span>" + unitChips() + "</div>" + projectTable();
  }

  function sec(id, title, body, o) {
    o = o || {};
    return '<details class="sec' + (o.hl ? " is-new" : "") + (o.dim ? " dim" : "") + '" id="' + id + '"' + (o.open ? " open" : "") + "><summary><span>" + esc(title) + (o.badge || "") + (o.dim ? ' <span class="same">Same as today</span>' : "") + "</span>" + (o.right ? '<span class="sum-r">' + o.right + "</span>" : "") + '</summary><div class="body">' + body + "</div></details>";
  }

  function projectView(id) {
    var p = project(id);
    if (!p) return notFound();
    var prop = p.proposalId ? proposal(p.proposalId) : null;
    var pend = pendingCOs(p);
    var pendAmt = pend.reduce(function (a, c) { return a + c.amount; }, 0);
    var trades = tradesOf(p);
    var awarded = p.bids.filter(function (b) { return b.status === "Selected"; });
    var tp = toPick(p);
    var pms = permitsOf(p);
    var next = upcoming(pms)[0];
    var oldN = pms.filter(isOld).length;

    var wizard = '<div class="wizard">' + ["Project", "Schedule", "Execution", "Operations", "Procurement & Assets", "Review"].map(function (s, i) { return '<span class="' + (i === 0 ? "on" : "") + '"><b>' + (i + 1) + "</b>" + s + "</span>"; }).join("") + "</div>";

    function gl(to, label, val, warn) { return '<button type="button" data-action="jump" data-to="' + to + '"><small>' + label + "</small><b>" + val + "</b>" + (warn ? "<span>" + warn + "</span>" : "") + "</button>"; }
    var glance = '<div class="glance">' +
      gl("sec-co", "Contract total", money(runningTotal(p)), pend.length ? "+" + money(pendAmt) + " waiting for signature" : "") +
      gl("sec-team", "Trade contractors", trades.length ? tradesOf(p).filter(function (tr) { return picked(p, tr); }).length + " of " + trades.length + " picked" : "No bids yet", tp.length ? plural(tp.length, "trade", "trades") + " ready for Camille's pick" : "") +
      gl("sec-permits", "Next inspection", next ? esc(next.nextInspection.what) + ", " + fmt(next.nextInspection.date) : "None scheduled", "") +
      gl("sec-permits", "Permits", plural(pms.length, "permit", "permits"), oldN ? plural(oldN, "note", "notes") + " over 2 weeks old" : "") +
      "</div>";

    var status = '<div class="status-card"><div class="row between"><b>Project Status</b><span class="small muted">Progress ' + p.progress + '% complete</span></div><div class="grid3">' +
      '<div class="box"><small>Overall Status</small>' + esc(p.status) + '</div><div class="box"><small>Current Phase</small>' + esc(p.phase) + '</div><div class="box"><small>Project Health</small>' + esc(p.health) + "</div></div>" +
      '<div class="box"><small>Detailed Status</small>' + esc(p.detailed) + "</div>" + '<p class="small chg-line" style="margin:10px 0 0">' + N() + " At a glance: tap any box to jump to it.</p>" + glance + "</div>";

    var jump = '<nav class="jumpnav" aria-label="Sections on this page">' + [["sec-team", "Team"], ["sec-co", "Contract"], ["sec-permits", "Permits"], ["sec-contacts", "Contacts"], ["sec-details", "Details"]].map(function (j) {
      return '<button type="button" data-action="jump" data-to="' + j[0] + '">' + j[1] + "</button>";
    }).join("") + N() + "</nav>";

    // Team: our team as today, then the trade contractors and their bids
    var t = p.team;
    var team = '<h3 class="sub-h">Our team <span class="same">Same as today</span></h3><dl class="info">' + [["Executive PM", t.executivePM], ["PM2", t.pm2], ["Construction Admin", t.constructionAdmin], ["Site Super", t.siteSuper], ["Estimator", t.estimator], ["Engineer", t.engineer]]
      .map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + (r[1] ? esc(r[1]) : '<span class="muted">Select</span>') + "</dd></div>"; }).join("") + "</dl>" +
      '<h3 class="sub-h">Trade contractors' + W() + "</h3>" +
      (awarded.length ? '<div class="tw"><table><thead><tr><th>Trade</th><th>Company</th><th>Contact</th><th>Phone</th><th class="num">Bid</th></tr></thead><tbody>' + awarded.map(function (b) { var c = contact(b.contactId); return "<tr><td><b>" + esc(b.trade) + "</b></td><td>" + esc(c.company) + "</td><td>" + esc(c.name) + "</td><td>" + tel(c.phone) + '</td><td class="num">' + money(b.amount) + "</td></tr>"; }).join("") + "</tbody></table></div>"
        : '<p class="muted small" style="margin:0">None picked yet.' + (tp.length ? " Bids are in for " + esc(tp.join(", ")) + "." : "") + "</p>");
    if (trades.length) {
      var back = p.bids.filter(function (b) { return b.received; }).length;
      team += '<details class="bids"' + (tp.length ? " open" : "") + "><summary>Bids: " + p.bids.length + " requested, " + back + " back" + (tp.length ? ' · <span class="warn">' + plural(tp.length, "trade", "trades") + " ready for Camille's pick</span>" : "") + W() + "</summary>" +
        '<p class="muted small" style="margin:8px 0 0">Sent from the bids email account. Camille picks, then mark the pick here.</p>';
      trades.forEach(function (tr) {
        var list = bidsFor(p, tr);
        var got = list.filter(function (b) { return b.amount != null; });
        var low = got.length ? Math.min.apply(null, got.map(function (b) { return b.amount; })) : null;
        var isPicked = picked(p, tr);
        team += '<div class="trade-h">' + esc(tr) + ' <span class="muted small">' + list.length + " requested · " + got.length + " back" + (low != null ? " · lowest " + money(low) : "") + "</span>" + (!isPicked && got.length ? ' <span class="pill amber">Ready for Camille\'s pick</span>' : "") + "</div>" +
          '<div class="tw"><table><thead><tr><th>Company</th><th>Phone</th><th>Requested</th><th>Received</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead><tbody>' +
          list.map(function (b) {
            var c = contact(b.contactId);
            var btn = !isPicked && b.status === "Received" ? '<button class="btn sm ghost" data-action="award" data-id="' + p.id + '" data-c="' + b.contactId + '" data-t="' + esc(tr) + '">Camille\'s pick</button>' : "";
            return "<tr><td>" + esc(c.company) + '<br><span class="small muted">' + esc(c.name) + "</span></td><td>" + tel(c.phone) + "</td><td>" + fmt(b.requested) + "</td><td>" + (b.received ? fmt(b.received) : '<span class="muted">Waiting</span>') + '</td><td class="num">' + money(b.amount) + "</td><td>" + statusPill(b.status) + "</td><td>" + btn + "</td></tr>";
          }).join("") + "</tbody></table></div>";
      });
      team += "</details>";
    } else {
      team += '<p class="muted small">No bids requested on this project yet.</p>';
    }

    // Contract and change orders
    var coRows = '<tr><td><b>Original contract</b></td><td>' + (p.signedDate ? "Signed " + fmt(p.signedDate) : "") + '</td><td></td><td class="num">' + money(p.contractAmount) + "</td></tr>";
    p.changeOrders.forEach(function (c) {
      coRows += '<tr class="' + (c.status === "Signed" ? "" : "pending") + '"><td><b>Change order ' + c.n + "</b><br>" + esc(c.what) + "</td><td>" + statusPill(c.status) + '<br><span class="small muted">' + fmt(c.date) + "</span></td><td>" +
        (c.status !== "Signed" ? '<button class="btn sm ghost" data-action="sign-co" data-id="' + p.id + '" data-n="' + c.n + '">Mark signed (demo)</button>' : "") + '</td><td class="num">+' + money(c.amount) + "</td></tr>";
    });
    coRows += '<tr class="total"><td>Running total</td><td class="small muted">Original plus signed change orders</td><td></td><td class="num">' + money(runningTotal(p)) + "</td></tr>";
    if (pendAmt) coRows += '<tr class="pending"><td colspan="3">Waiting for signature, not in the total yet</td><td class="num">+' + money(pendAmt) + "</td></tr>";
    var co = '<p class="muted small" style="margin-top:0">The original contract stays the same. Each change is its own numbered change order, signed, then added to the total.' + (p.changeOrders.length ? "" : " No change orders on this project.") + '</p><div class="tw"><table><thead><tr><th>Item</th><th>Status</th><th></th><th class="num">Amount</th></tr></thead><tbody>' + coRows + "</tbody></table></div>" +
      '<details class="more"><summary>+ Add a change order</summary><form data-form="co" data-id="' + p.id + '" class="row" style="margin-top:10px"><div class="grow"><label class="f" for="co-what">What changed</label><input type="text" id="co-what" name="what" required placeholder="e.g. Add a second exterior outlet"></div><div style="width:140px"><label class="f" for="co-amt">Amount</label><input type="number" id="co-amt" name="amount" min="0" step="50" required></div><button class="btn sm" type="submit" style="align-self:flex-end;margin-bottom:4px">Add and send for signature</button></form></details>' +
      '<p class="small" style="margin:10px 0 0"><span class="ask-tag">To confirm</span> Who signs a change order: the client only, or Camille too.</p>';

    var permits = pms.length ? '<div class="list">' + pms.map(function (x) {
      var n = x.notes[0];
      return '<div class="item"><div><div class="t">' + esc(x.type) + " · " + esc(x.number) + '</div><div class="m' + (isOld(x) ? " age-old" : "") + '">' + (n ? "Latest note " + fmt(n.date) + " (" + ago(n.date) + "): " + esc(n.text) : "No notes yet") + '</div></div><div class="r">' + statusPill(x.status) + '<a class="btn sm ghost" href="#permits" data-goto="' + x.id + '">Update</a></div></div>';
    }).join("") + "</div>" : '<p class="muted">No permits on this project.</p>';

    var cts = '<div class="tw"><table><thead><tr><th>Name</th><th>Role</th><th>Phone</th><th>Email</th></tr></thead><tbody>' +
      p.contactIds.map(function (cid) { var c = contact(cid); return "<tr><td><b>" + esc(c.name) + "</b>" + (c.company ? '<br><span class="small muted">' + esc(c.company) + "</span>" : "") + "</td><td>" + esc(c.role) + "</td><td>" + tel(c.phone) + '</td><td class="small">' + mail(c.email) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      '<p class="muted small" style="margin:8px 0 0">Trade contractors are listed under Team.</p>';

    var details = '<dl class="info"><div><dt>Client</dt><dd>' + esc(clientName(p.clientId)) + "</dd></div><div><dt>Address</dt><dd>" + esc(p.address) + "</dd></div><div><dt>Business unit</dt><dd>" + esc(p.unit) + "</dd></div><div><dt>Project #</dt><dd>" + esc(p.number) + "</dd></div><div><dt>Contract amount</dt><dd>" + money(p.contractAmount) + "</dd></div><div><dt>Contract signed</dt><dd>" + (p.signedDate ? fmt(p.signedDate) : "") + "</dd></div></dl>" +
      (prop ? '<p class="small" style="margin:12px 0 0">Created from <a href="#proposal-' + prop.id + '">Proposal #' + prop.number + " (v" + current(prop).v + ")</a> · contract signed " + fmt(p.signedDate) + ' · <a href="#project-' + p.id + '" data-action="noop">Signed contract in the project folder</a>' + W() + '</p><p class="muted small" style="margin:4px 0 0">Client, address, scope and amount came over from the signed proposal.</p>' : "");

    return '<a class="back" href="#projects">← Projects</a><h1 class="page-title" style="margin:6px 0 2px">' + esc(p.name) + '</h1><p class="sub" style="text-align:center">Project #' + esc(p.number) + " · " + esc(p.unit) + " · Client: " + esc(clientName(p.clientId)) + "</p>" + wizard + status + jump +
      sec("sec-team", "Team", team, { open: true, hl: true, right: awarded.length ? plural(awarded.length, "trade contractor", "trade contractors") : tp.length ? '<span class="warn">' + plural(tp.length, "trade", "trades") + " to pick</span>" : "" }) +
      sec("sec-co", "Contract & Change Orders", co, { open: true, hl: true, badge: W(), right: money(runningTotal(p)) + (pendAmt ? ' <span class="warn">+' + money(pendAmt) + " waiting</span>" : "") }) +
      sec("sec-permits", "Permits", permits, { open: true, hl: true, badge: W(), right: oldN ? '<span class="warn">' + plural(oldN, "old note", "old notes") + "</span>" : plural(pms.length, "permit", "permits") }) +
      sec("sec-contacts", "Project Contacts", cts, { open: true, hl: true, badge: W(), right: plural(p.contactIds.length, "contact", "contacts") }) +
      sec("sec-details", "Project Details", details, { dim: true }) +
      sec("sec-scope", "Scope of Work", '<p class="muted">Same as today.</p>', { dim: true }) +
      sec("sec-property", "Property Details", '<p class="muted">Same as today.</p>', { dim: true }) +
      sec("sec-wins", "Weekly Wins", '<p class="muted">Same as today.</p>', { dim: true });
  }

  // Daily Permit & Inspection Check-In
  var CHECKS = ["No change", "New comments", "Inspection scheduled", "Failed inspection", "Approved"];

  function permitGroups() {
    var g = {};
    S.permits.forEach(function (x) { (g[x.jurisdiction] = g[x.jurisdiction] || []).push(x); });
    return Object.keys(g).sort().map(function (j) {
      return { j: j, list: g[j].slice().sort(function (a, b) {
        var ad = a.notes[0] ? a.notes[0].date : "0000", bd = b.notes[0] ? b.notes[0].date : "0000";
        return ad < bd ? -1 : ad > bd ? 1 : 0;
      }) };
    });
  }
  function permitOrder() { var all = []; permitGroups().forEach(function (g) { all = all.concat(g.list); }); return all; }
  function nextToDo(id) {
    var all = permitOrder(), i = 0;
    for (; i < all.length; i++) if (all[i].id === id) break;
    for (var k = 1; k <= all.length; k++) { var x = all[(i + k) % all.length]; if (!doneToday(x)) return x.id; }
    return null;
  }
  function shown(x) { return pFilter === "all" || (pFilter === "todo" && !doneToday(x)) || (pFilter === "old" && isOld(x)) || x.id === openPermit; }

  function permitPanel(x) {
    var n = x.notes[0], pj = project(x.projectId), fid = "n-" + x.id, old = isOld(x);
    var latest = n
      ? '<div class="latest' + (old ? " old" : "") + '"><div class="lh"><span>Latest note · ' + fmtLong(n.date) + " · " + esc(n.time || "") + " · " + esc(n.by) + "</span>" + (old ? '<span class="pill amber">Over 2 weeks old</span>' : "") + "</div><p>" + esc(n.text) + '</p><div class="chips"><span>' + esc(n.check) + "</span>" + (n.inspection ? "<span>Inspection: " + esc(n.inspection) + "</span>" : "") + (n.flag ? "<span>Flagged to PM</span>" : "") + (n.row ? "<span>Durham ROW request sent</span>" : "") + "</div></div>"
      : '<div class="latest none"><div class="lh">No notes yet on this permit</div></div>';
    var earlier = x.notes.slice(1);
    var hist = earlier.length ? '<details class="history" open><summary>Earlier notes (' + earlier.length + ')</summary><ol class="hist">' + earlier.map(function (h) {
      return '<li><div class="hd">' + fmtLong(h.date) + " · " + esc(h.time || "") + " · " + esc(h.by) + " · " + esc(h.check) + "</div>" + esc(h.text) + "</li>";
    }).join("") + "</ol></details>" : "";
    return '<div class="prw-p">' +
      '<div class="portal"><span><b>' + esc(x.portal) + '</b><br><span class="small muted">' + esc(x.number) + ' · <a href="#project-' + pj.id + '">' + esc(pj.name) + '</a></span></span><span class="btn sm ghost" style="opacity:.6" title="Opens the portal in the live version">Open portal</span></div>' +
      latest +
      '<form data-form="note" data-id="' + x.id + '" class="note-box"><label class="f" for="' + fid + '"><b style="color:var(--navy)">Add today\'s update</b></label><textarea id="' + fid + '" name="text" required placeholder="Review comments, results, follow-ups"></textarea>' +
      '<div class="row" style="margin-top:8px"><div class="grow"><label class="f" for="' + fid + '-c">Today\'s check</label><select id="' + fid + '-c" name="check">' + CHECKS.map(function (c) { return "<option>" + c + "</option>"; }).join("") + "</select></div>" +
      '<div class="btn-row"><button class="btn ghost" type="submit" name="go" value="stay">Save</button><button class="btn" type="submit" name="go" value="next">Save and open next' + N() + "</button></div></div>" +
      '<details class="more"><summary>More fields</summary><div class="fgrid"><div><label class="f" for="' + fid + '-i">Inspection requested</label><input type="text" id="' + fid + '-i" name="inspection" placeholder="e.g. Footing, 11/3"></div><div><label class="f" for="' + fid + '-d">Command Center direction</label><input type="text" id="' + fid + '-d" name="direction" placeholder="What to schedule today"></div>' +
      '<label class="check"><input type="checkbox" name="flag"> Flag to PM</label>' + (x.durham ? '<label class="check"><input type="checkbox" name="row"> Durham ROW request submitted</label>' : "") + "</div></details></form>" +
      hist + "</div>";
  }

  function permitRow(x) {
    var n = x.notes[0], open = openPermit === x.id, old = isOld(x), today = doneToday(x);
    var meta = !n ? "No notes yet" : today ? "Updated today · " + esc(n.by) : "Last note " + fmt(n.date) + " · " + ago(n.date) + " · " + esc(n.by);
    return '<article class="prw' + (open ? " open" : "") + (today ? " done" : "") + '" id="permit-' + x.id + '">' +
      '<button type="button" class="prw-h" data-action="toggle-permit" data-id="' + x.id + '" aria-expanded="' + open + '">' +
      '<span class="prw-main"><span class="prw-t"><b>' + esc(x.address) + '</b><span class="tag">' + esc(x.type) + "</span></span>" +
      '<span class="prw-note">' + (n ? esc(n.text) : '<span class="muted">Nothing written yet.</span>') + "</span>" +
      '<span class="prw-meta' + (old && !today ? " age-old" : "") + '">' + meta + "</span></span>" +
      '<span class="prw-r">' + statusPill(x.status) + (today ? '<span class="tick" aria-label="Updated today">✓</span>' : "") + '<span class="chev" aria-hidden="true"></span></span></button>' +
      (open ? permitPanel(x) : "") + "</article>";
  }

  function permitsView() {
    var total = S.permits.length;
    var done = S.permits.filter(doneToday).length;
    var todo = total - done;
    var old = S.permits.filter(isOld).length;
    function chip(f, label) { return '<button type="button" data-action="pfilter" data-f="' + f + '" aria-pressed="' + (pFilter === f) + '">' + label + "</button>"; }
    var h = '<a class="back" href="#home">← Main Page</a><h1 class="screen">Daily Permit &amp; Inspection Check-In</h1><p class="sub">Every permit shows its latest note, whatever day it was written. Open one to add today\'s update.' + W() + "</p>" +
      '<details class="sec"><summary><span>Daily check-in steps <span class="same">Same as today</span></span></summary><div class="body"><ol class="small" style="margin:0;padding-left:18px"><li>Check the Command Center for today\'s direction.</li><li>Durham ROW, by 7:30 a.m.: submit a ROW request for every Durham site working in the ROW.</li><li>Check each portal for status, new review comments and inspection results.</li><li>Schedule the inspections directed.</li><li>Add a short note on each permit.</li><li>Flag failed inspections or new review comments to the PM.</li></ol></div></details>' +
      '<div class="card daybar"><div class="row between"><b>' + fmtLong(T) + "</b><span class=\"small\">" + done + " of " + total + " updated today" + N() + '</span></div><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + done + '"><i style="width:' + Math.round(done / total * 100) + '%"></i></div></div>' +
      '<div class="fchips" role="group" aria-label="Show" style="margin-bottom:6px">' + chip("all", "All " + total) + chip("todo", "Not updated today " + todo) + chip("old", "Over 2 weeks old " + old) + "</div>" +
      '<p class="small muted" style="margin:0 0 4px">Grouped by city, so each portal is checked once. Oldest note first.' + N() + "</p>";
    var any = false;
    permitGroups().forEach(function (g) {
      var list = g.list.filter(shown);
      if (!list.length) return;
      any = true;
      var portals = [];
      g.list.forEach(function (x) { if (portals.indexOf(x.portal) === -1) portals.push(x.portal); });
      h += '<section class="pgroup"><div class="pg-h"><b>' + esc(g.j) + '</b><span class="small muted">' + esc(portals.join(" · ")) + "</span></div>" +
        (g.j === "Durham" ? '<p class="pg-note">Right-of-way requests are due by 7:30 a.m. for Durham sites working in the right-of-way.</p>' : "") +
        list.map(permitRow).join("") + "</section>";
    });
    if (!any) h += '<p class="muted" style="margin-top:16px">' + (pFilter === "todo" ? "Every permit has been updated today." : "No permits match.") + "</p>";
    return h + '<p class="small muted" style="margin-top:16px">Portal logins are kept in the password manager, not on this page.</p>';
  }

  function notFound() { return '<a class="back" href="#home">← Main Page</a><p>That page is not in the mockup.</p>'; }

  // Search across everything, so nobody has to remember where a thing lives
  function searchIndex() {
    var r = [];
    S.projects.forEach(function (p) { r.push({ k: "Project", t: p.name, s: p.unit + " · " + p.phase + " · " + p.number, href: "#project-" + p.id, x: [p.name, p.address, p.number, p.unit, clientName(p.clientId)].join(" ") }); });
    S.contacts.forEach(function (c) {
      var on = S.projects.filter(function (p) { return p.contactIds.indexOf(c.id) > -1 || p.bids.some(function (b) { return b.contactId === c.id && b.status === "Selected"; }); });
      if (!on.length) on = S.projects.filter(function (p) { return p.bids.some(function (b) { return b.contactId === c.id; }); });
      var isSub = c.role === "Subcontractor";
      var props = S.proposals.filter(function (p) { return p.clientId === c.id; });
      var where = on.length ? on.map(function (p) { return p.name.split(" - ")[0]; }).join(", ") : props.length ? "Proposal: " + props[0].name : "";
      r.push({ k: "Person", t: c.name + (c.company ? ", " + c.company : ""), s: (isSub ? c.trade : c.role) + " · " + c.phone + (where ? " · " + where : ""),
        href: on.length ? "#project-" + on[0].id : props.length ? "#proposal-" + props[0].id : "", sec: on.length ? (isSub ? "sec-team" : "sec-contacts") : "", x: [c.name, c.company, c.role, c.trade, c.phone, c.email].join(" ") });
    });
    S.permits.forEach(function (x) { r.push({ k: "Permit", t: x.address + " · " + x.type, s: x.number + " · " + x.status + (x.notes[0] ? " · last note " + fmt(x.notes[0].date) : ""), href: "#permits", go: x.id, x: [x.address, x.type, x.number, x.jurisdiction, x.status].join(" ") }); });
    S.proposals.forEach(function (p) { r.push({ k: "Proposal", t: p.name, s: "#" + p.number + " · " + p.status + " · " + clientName(p.clientId), href: "#proposal-" + p.id, x: [p.name, "#" + p.number, p.address, p.status, clientName(p.clientId)].join(" ") }); });
    S.deals.forEach(function (dl) { r.push({ k: "Deal", t: dl.name, s: dl.stage + " · " + dl.address, href: "#deals", x: [dl.name, dl.address, dl.stage].join(" ") }); });
    return r;
  }

  var q = document.getElementById("q"), results = document.getElementById("results");
  function runSearch() {
    var v = q.value.trim().toLowerCase();
    if (v.length < 2) { results.hidden = true; results.innerHTML = ""; return; }
    var words = v.split(/\s+/);
    var hits = searchIndex().filter(function (r) { var x = r.x.toLowerCase(); return words.every(function (w) { return x.indexOf(w) > -1; }); }).slice(0, 10);
    results.innerHTML = hits.length ? hits.map(function (r) {
      var inner = '<span class="k">' + r.k + "</span><span><b>" + esc(r.t) + "</b><small>" + esc(r.s) + "</small></span>";
      if (!r.href) return '<div class="hit">' + inner + "</div>";
      return '<a class="hit" href="' + r.href + '"' + (r.go ? ' data-goto="' + r.go + '"' : "") + (r.sec ? ' data-sec="' + r.sec + '"' : "") + ">" + inner + "</a>";
    }).join("") : '<p class="none">Nothing matches "' + esc(q.value.trim()) + '".</p>';
    results.hidden = false;
  }
  function closeSearch() { q.value = ""; results.hidden = true; results.innerHTML = ""; }
  q.addEventListener("input", runSearch);
  q.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeSearch();
    if (e.key === "Enter") { var a = results.querySelector("a.hit"); if (a) { e.preventDefault(); a.click(); } }
  });

  // Router
  function render(keepScroll) {
    var y = window.scrollY;
    var hash = (location.hash || "#home").slice(1);
    var html;
    if (hash === "home" || hash === "") html = home();
    else if (hash === "proposals") html = pipelineView();
    else if (hash === "deals") { html = pipelineView(); if (!pending) pending = "st-deals"; }
    else if (hash.indexOf("proposal-") === 0) html = proposalDetail(hash.slice(9));
    else if (hash === "projects") html = projectsView();
    else if (hash.indexOf("project-") === 0) html = projectView(hash.slice(8));
    else if (hash === "permits") html = permitsView();
    else html = notFound();
    document.getElementById("app").innerHTML = html;
    if (pending) { var to = pending; pending = null; setTimeout(function () { jumpTo(to); }, 30); }
    else window.scrollTo({ top: keepScroll ? y : 0, behavior: "instant" });
  }

  function jumpTo(id, quiet) {
    var el = document.getElementById(id);
    if (!el) return;
    if (el.tagName === "DETAILS") el.open = true;
    el.scrollIntoView({ block: "start" });
    if (quiet) return;
    el.classList.add("flash");
    setTimeout(function () { el.classList.remove("flash"); }, 1800);
  }

  function focusNote(id) {
    if (window.innerWidth <= 620) return;
    var t = document.getElementById("n-" + id);
    if (t) t.focus({ preventScroll: true });
  }

  var toastTimer;
  function toast(msg) {
    var t = document.getElementById("toast");
    t.innerHTML = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 6500);
  }

  function setMarks(on) {
    document.body.classList.toggle("marks", on);
    var b = document.querySelector('[data-action="marks"]');
    b.setAttribute("aria-pressed", String(on));
    b.textContent = on ? "Hide what changed" : "Show what changed";
    try { localStorage.setItem(MARKS, on ? "1" : ""); } catch (e) { /* ignore */ }
  }

  function nextProjectNumber(unit) {
    var n = S.projects.filter(function (p) { return p.unit === unit; }).length + 1;
    return unit + "-26-12-" + ("00" + n).slice(-3);
  }

  // Actions
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".searchbar")) results.hidden = true;
    var link = e.target.closest("[data-goto],[data-sec]");
    if (link) {
      if (link.hasAttribute("data-goto")) { openPermit = link.getAttribute("data-goto"); pFilter = "all"; pending = "permit-" + openPermit; }
      else pending = link.getAttribute("data-sec");
      if (link.classList.contains("hit")) closeSearch();
      if (link.getAttribute("href") === location.hash) { e.preventDefault(); render(true); }
      return;
    }
    if (e.target.closest("a.hit")) { closeSearch(); return; }
    var b = e.target.closest("[data-action]");
    if (!b) return;
    var a = b.getAttribute("data-action"), id = b.getAttribute("data-id");
    if (a === "noop") { e.preventDefault(); toast("In the live version this opens the project folder in Google Drive."); return; }
    if (a === "marks") { setMarks(!document.body.classList.contains("marks")); return; }
    if (a === "reset") { try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ } S = fresh(); openPermit = null; pFilter = "all"; unitFilter = "All"; render(); toast("Demo data reset."); return; }
    if (a === "jump") { jumpTo(b.getAttribute("data-to")); return; }
    if (a === "unit") { unitFilter = b.getAttribute("data-u"); render(true); return; }
    if (a === "pfilter") { pFilter = b.getAttribute("data-f"); openPermit = null; render(true); return; }
    if (a === "toggle-permit") {
      openPermit = openPermit === id ? null : id;
      render(true);
      if (openPermit) { jumpTo("permit-" + id, true); focusNote(id); }
      return;
    }
    if (a === "mark-sent") { var p0 = proposal(id); p0.status = "Sent"; p0.sentDate = T; save(); render(true); toast("Marked sent. It now shows under \"With the client\"."); return; }
    if (a === "approve") { var p = proposal(id); p.status = "Client approved"; p.approvedDate = T; save(); render(true); toast("Marked client approved. Next: send the contract."); return; }
    if (a === "send-contract") { var p2 = proposal(id); p2.status = "Contract sent"; p2.contractSentDate = T; save(); render(true); toast("Contract sent for signature. It now shows under \"Contract out for signature\"."); return; }
    if (a === "sign-contract") {
      var pr = proposal(id), v = current(pr);
      var np = { id: "pr" + (S.projects.length + 1) + "x", name: pr.name, address: pr.address, unit: pr.unit === "Real Estate" ? "EDP" : pr.unit, number: "", clientId: pr.clientId,
        status: "Active", phase: "Pre-Construction", health: "On Track", progress: 0, proposalId: pr.id, contractAmount: v.amount, signedDate: T,
        detailed: "Created from the signed contract. Project setup starting.", fromSigning: true,
        team: { executivePM: "Camille A.", pm2: "", constructionAdmin: "Rose C.", siteSuper: "", estimator: "", engineer: "" },
        changeOrders: [], bids: [], contactIds: [pr.clientId] };
      np.number = nextProjectNumber(np.unit);
      S.projects.push(np);
      pr.status = "Contract signed"; pr.signedDate = T; pr.projectId = np.id;
      save();
      location.hash = "#project-" + np.id;
      toast("<b>Contract signed.</b> Project created from the proposal, Rose C emailed that setup can start, and the signed PDF saved in the project folder.");
      return;
    }
    if (a === "deal-to-proposal") {
      var dl = find(S.deals, id);
      var num = Math.max.apply(null, S.proposals.map(function (x) { return x.number; })) + 1;
      var np2 = { id: "p" + num, number: num, name: dl.name, clientId: dl.clientId || "", address: dl.address, unit: dl.unit === "Real Estate" ? "EDP" : dl.unit, kind: "Standard template", scope: "From the deal: " + dl.next,
        status: "Draft", sentDate: T, versions: [{ v: 1, date: T, amount: 0, note: "Started from the deal" }] };
      S.proposals.unshift(np2); dl.proposalId = np2.id; dl.stage = "Proposal started";
      save(); location.hash = "#proposal-" + np2.id; toast("Proposal started from the deal. Client and address came over.");
      return;
    }
    if (a === "award") {
      var pj = project(id), trd = b.getAttribute("data-t"), cid = b.getAttribute("data-c");
      pj.bids.forEach(function (x) { if (x.trade === trd) x.status = x.contactId === cid ? "Selected" : "Not selected"; });
      save(); render(true); toast(esc(trd) + ": " + esc(contact(cid).company) + " is now listed under Trade contractors.");
      return;
    }
    if (a === "sign-co") {
      var pj2 = project(id), n = Number(b.getAttribute("data-n"));
      pj2.changeOrders.forEach(function (c) { if (c.n === n) { c.status = "Signed"; c.date = T; } });
      save(); render(true); toast("Change order " + n + " signed. Running total updated.");
    }
  });

  document.addEventListener("submit", function (e) {
    var f = e.target, kind = f.getAttribute("data-form");
    if (!kind) return;
    e.preventDefault();
    var id = f.getAttribute("data-id"), fd = new FormData(f);
    if (kind === "note") {
      var x = find(S.permits, id);
      x.notes.unshift({ date: T, time: nowTime(), by: "Rose C.", check: fd.get("check"), text: fd.get("text"), inspection: fd.get("inspection") || "", direction: fd.get("direction") || "", flag: !!fd.get("flag"), row: !!fd.get("row") });
      save();
      var goNext = e.submitter && e.submitter.value === "next";
      var nxt = goNext ? nextToDo(id) : null;
      openPermit = nxt;
      pending = "permit-" + (nxt || id);
      render(true);
      if (nxt) focusNote(nxt);
      toast(goNext ? (nxt ? "Saved. Next permit opened." : "Saved. Every permit has been updated today.") : "Saved. This is now the latest note and stays on top until the next update.");
    } else if (kind === "co") {
      var p = project(id);
      p.changeOrders.push({ n: p.changeOrders.length + 1, what: fd.get("what"), amount: Number(fd.get("amount")), status: "Waiting for signature", date: T });
      save(); render(true); toast("Change order added and sent for signature. It joins the total once signed.");
    } else if (kind === "version") {
      var pr = proposal(id);
      pr.versions.push({ v: current(pr).v + 1, date: T, amount: Number(fd.get("amount")), note: fd.get("note") });
      if (pr.status === "Draft") pr.status = "Sent";
      save(); render(true); toast("New version saved. Earlier versions are kept below it.");
    } else if (kind === "log") {
      var num = Math.max.apply(null, S.proposals.map(function (r) { return r.number; })) + 1;
      S.proposals.unshift({ id: "p" + num, number: num, name: fd.get("name"), clientId: fd.get("client"), address: "", unit: "EDP", kind: "Custom, " + String(fd.get("how")).toLowerCase(),
        scope: "Logged by hand.", status: "Sent", sentDate: fd.get("date") || T,
        versions: [{ v: 1, date: fd.get("date") || T, amount: Number(fd.get("amount") || 0), note: "Logged after sending" }] });
      save(); pending = "st-out"; render(true); toast("Added. It now shows under \"With the client\".");
    }
  });

  window.addEventListener("hashchange", function () { closeSearch(); render(false); });
  load();
  try { setMarks(localStorage.getItem(MARKS) === "1"); } catch (e) { setMarks(false); }
  render();
})();
