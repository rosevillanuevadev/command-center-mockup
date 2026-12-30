(function () {
  "use strict";

  var KEY = "cc-mockup-demo-v1b";
  var S;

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
  var TODAY = new Date(window.DEMO.today + "T12:00:00");
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function d(s) { return new Date(s + "T12:00:00"); }
  function fmt(s) { return s ? d(s).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : ""; }
  function fmtLong(s) { return d(s).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }); }
  function daysSince(s) { return Math.round((TODAY - d(s)) / 86400000); }
  function ago(s) { var n = daysSince(s); return n === 0 ? "today" : n === 1 ? "yesterday" : n + " days ago"; }
  function money(n) { return n == null ? "" : "$" + Number(n).toLocaleString("en-US"); }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function contact(id) { return find(S.contacts, id); }
  function project(id) { return find(S.projects, id); }
  function proposal(id) { return find(S.proposals, id); }
  function nowTime() { return new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); }
  function current(p) { return p.versions[p.versions.length - 1]; }
  function clientName(id) { var c = contact(id); return c ? (c.company ? c.company + " (" + c.name + ")" : c.name) : "No client yet"; }

  var OPEN = ["Draft", "Sent", "Negotiating", "Client approved", "Contract sent"];
  var WAITING = ["Sent", "Contract sent"];
  function statusPill(s) {
    var cls = { "Contract signed": "green", "Signed": "green", "Selected": "green", "Approved": "green", "Issued": "green", "Active": "green", "On Track": "green",
      "Client approved": "blue", "In Review": "blue", "Received": "blue", "Inspections": "blue", "Negotiating": "amber", "Watch": "amber",
      "Sent": "amber", "Contract sent": "amber", "Waiting for signature": "amber", "Requested": "", "Draft": "",
      "Declined": "red", "Expired": "red", "Withdrawn": "red", "At Risk": "red", "Not selected": "" }[s] || "";
    return '<span class="pill ' + cls + '">' + esc(s) + "</span>";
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

  // Views
  function tile(icon, title, desc, href, isNew) {
    if (!href) {
      return '<div class="tile off" title="Not part of this mockup"><div class="ic">' + ICON[icon] + "</div><div><b>" + esc(title) + "</b><span>" + esc(desc) + "</span></div></div>";
    }
    return '<a class="tile" href="' + href + '"><div class="ic">' + ICON[icon] + "</div><div><b>" + esc(title) + "</b><span>" + esc(desc) + "</span></div>" + (isNew ? '<span class="new">Updated</span>' : "") + "</a>";
  }

  function home() {
    var active = S.projects.filter(function (p) { return p.status === "Active"; }).length;
    var open = S.proposals.filter(function (p) { return OPEN.indexOf(p.status) > -1; }).length;
    var waiting = S.proposals.filter(function (p) { return WAITING.indexOf(p.status) > -1; });
    var followUps = waiting.filter(function (p) { return daysSince(waitingSince(p)) > 7; }).length;
    var coWaiting = 0;
    S.projects.forEach(function (p) { p.changeOrders.forEach(function (c) { if (c.status === "Waiting for signature") coWaiting++; }); });
    var inReview = S.permits.filter(function (p) { return p.status === "In Review"; }).length;
    var oldNotes = S.permits.filter(function (p) { return !p.notes.length || daysSince(p.notes[0].date) > 14; }).length;

    return '<h1 class="page-title">Project Command Center</h1>' +
      '<section class="intro"><h2>What\'s in this mockup</h2><ol>' +
      '<li><a href="#proposals">Deals &amp; Proposals</a>: deals (internal) and proposals (sent to clients) are kept separate, and either one can become a project. Each proposal version is kept, a "Waiting for signature" list shows what to follow up, and a signed contract creates the project and lets Rose C know.</li>' +
      '<li><a href="#project-pr1">A project page</a>: contract and change orders with a running total, Project Team as today plus a new Subcontractors section with bids, and the project\'s own contacts.</li>' +
      '<li><a href="#permits">Daily Permit &amp; Inspection Check-In</a>: the latest note on each permit always shows, a large notes box, a dated note history, and an "Add a permit" form so a new permit is entered once and shows on both the check-in and its project page.</li>' +
      '</ol><p>Demo data only. Click around: changes stay in this browser until you press "Reset demo". Faded tiles are not part of this mockup.</p></section>' +
      '<section class="panel"><div class="panel-label">Scoreboard</div><div class="scores">' +
      '<a class="score" href="#projects"><b>' + active + "</b><span>Active Projects</span></a>" +
      '<a class="score" href="#proposals"><b>' + open + "</b><span>Open Proposals</span></a>" +
      '<a class="score" href="#proposals"><b>' + waiting.length + '</b><span>Waiting for Signature</span><span class="new">New</span></a>' +
      '<a class="score" href="#project-pr1"><b>' + coWaiting + '</b><span>Change Orders to Sign</span><span class="new">New</span></a>' +
      '<a class="score" href="#permits"><b>' + inReview + "</b><span>Permits in Review</span></a>" +
      '</div><hr><div class="panel-label">Flags</div><div class="flags">' +
      '<a class="flag" href="#proposals">Follow-ups due <b>' + followUps + "</b></a>" +
      '<a class="flag" href="#permits">Permit notes over 2 weeks old <b>' + oldNotes + "</b></a>" +
      '<span class="flag calm">Need Attention <b>' + S.projects.filter(function (p) { return p.health === "At Risk"; }).length + "</b></span>" +
      "</div></section>" +
      '<h2 class="ask">What would you like to <span class="script">view</span> or <span class="script">do</span>?</h2>' +
      '<section class="panel"><div class="panel-label">Execute</div><div class="tiles">' +
      tile("clip", "Daily Permit & Inspection Check-In", "Latest note on every permit, add today's update", "#permits", true) +
      tile("send", "Submit Permit & Inspection Requests", "Request permits and inspections", null) +
      tile("list", "To-Do List", "See, add and check off open to-dos", null) +
      tile("chat", "Communications", "Calls, meetings, and follow-up items", null) +
      "</div></section>" +
      '<section class="panel"><div class="panel-label">Create or Update</div><div class="tiles">' +
      tile("doc", "Deals & Proposals", "Deals and proposals, kept separate. Either one can become a project", "#proposals", true) +
      tile("folder", "Projects", "Change orders, subcontractors, bids and contacts on each project", "#projects", true) +
      "</div></section>" +
      '<section class="panel"><div class="panel-label">View</div><div class="tiles">' +
      tile("cal", "Calendar", "Deliveries, inspections and meetings", null) +
      tile("award", "Weekly Wins", "Weekly wins across all projects", null) +
      tile("user", "Contacts", "Client contacts, titles, phone numbers", null) +
      tile("note", "Bulletin Board", "Notes and announcements for the team", null) +
      "</div></section>" +
      '<div class="full-dev">FULL DEVELOPMENT PROJECTS</div>';
  }

  function waitingSince(p) { return p.status === "Contract sent" ? (p.contractSentDate || p.sentDate) : (current(p).date || p.sentDate); }

  function proposalRow(p) {
    var v = current(p);
    var right = statusPill(p.status);
    if (WAITING.indexOf(p.status) > -1) {
      var n = daysSince(waitingSince(p));
      right = (n > 7 ? '<span class="pill amber">Follow up: ' + n + " days</span>" : '<span class="muted small">' + (n === 0 ? "sent today" : n + (n === 1 ? " day" : " days")) + "</span>") + right;
    }
    return '<a class="item" href="#proposal-' + p.id + '"><div><div class="t">' + esc(p.name) + '</div><div class="m">Proposal #' + p.number + " · v" + v.v + " · " + esc(clientName(p.clientId)) + " · " + money(v.amount) + "</div></div><div class=\"r\">" + right + "</div></a>";
  }

  function flow(tab) {
    if (tab === "deals") return '<div class="flow"><span>Deal (internal)</span><i>›</i><span>Ready to start</span><i>›</i><span>Project created</span></div>';
    return '<div class="flow"><span>Proposal (versions)</span><i>›</i><span>Client approves</span><i>›</i><span>Contract signed</span><i>›</i><span>Project created</span></div>';
  }

  function proposalsView(tab) {
    var h = '<a class="back" href="#home">← Main Page</a><div class="tabs"><a href="#deals" class="' + (tab === "deals" ? "on" : "") + '">Deals</a><a href="#proposals" class="' + (tab === "proposals" ? "on" : "") + '">Proposals</a></div>' + flow(tab);
    if (tab === "deals") {
      h += '<h1 class="screen">Deals</h1><p class="sub">Internal opportunities. A deal stays inside the team and never goes to a client, so it doesn\'t become a proposal. When a deal goes ahead, turn it straight into a project so nothing is typed twice.</p><div class="list">';
      S.deals.forEach(function (dl) {
        h += '<div class="item"><div><div class="t">' + esc(dl.name) + '</div><div class="m">' + esc(dl.unit) + " · " + esc(dl.address) + '</div><div class="m">Next: ' + esc(dl.next) + " · due " + fmt(dl.due) + '</div></div><div class="r"><span class="pill">' + esc(dl.stage) + "</span>" +
          (dl.projectId ? '<a class="btn sm ghost" href="#project-' + dl.projectId + '">Open the project</a>' : '<button class="btn sm" data-action="deal-to-project" data-id="' + dl.id + '">Turn into project</button>') + "</div></div>";
      });
      return h + "</div>";
    }
    var waiting = S.proposals.filter(function (p) { return WAITING.indexOf(p.status) > -1; })
      .sort(function (a, b) { return daysSince(waitingSince(b)) - daysSince(waitingSince(a)); });
    var open = S.proposals.filter(function (p) { return OPEN.indexOf(p.status) > -1 && WAITING.indexOf(p.status) === -1; });
    var closed = S.proposals.filter(function (p) { return OPEN.indexOf(p.status) === -1; });

    h += '<div class="row between"><h1 class="screen">Proposals</h1><span class="btn" title="Same as today" style="opacity:.5">+ Add New Proposal</span></div>' +
      '<p class="sub">Every proposal lives here, including the ones sent by hand, so anyone can see what is out and what still needs a signature.</p>' +
      '<details class="logform"><summary>+ Log a proposal that was sent outside the Command Center <span class="new">New</span></summary><div class="body">' +
      '<p class="muted small" style="margin-top:0">For custom proposals and contracts sent by hand in SignWell or by email. Takes a minute and keeps the list complete.</p>' +
      '<form data-form="log"><div class="fgrid">' +
      '<div class="full"><label class="f" for="lg-name">Proposal name</label><input type="text" id="lg-name" name="name" required placeholder="e.g. Maple St Cafe - Durham"></div>' +
      '<div><label class="f" for="lg-client">Client</label><select id="lg-client" name="client">' + S.contacts.filter(function (c) { return c.role === "Client"; }).map(function (c) { return '<option value="' + c.id + '">' + esc(c.company || c.name) + "</option>"; }).join("") + "</select></div>" +
      '<div><label class="f" for="lg-amt">Amount</label><input type="number" id="lg-amt" name="amount" min="0" step="100" placeholder="0"></div>' +
      '<div><label class="f" for="lg-date">Date sent</label><input type="date" id="lg-date" name="date" value="' + window.DEMO.today + '"></div>' +
      '<div><label class="f" for="lg-how">Sent how</label><select id="lg-how" name="how"><option>By hand in SignWell</option><option>By email</option></select></div>' +
      '<div class="full"><label class="f" for="lg-pdf">Proposal PDF</label><input type="text" id="lg-pdf" name="pdf" placeholder="Upload the PDF (not active in the mockup)" disabled></div>' +
      '</div><div class="row" style="margin-top:12px"><button class="btn" type="submit">Add to Proposals</button></div></form></div></details>' +
      '<div class="card hl"><h2>Waiting for signature <span class="new">New</span></h2><p class="muted small" style="margin-top:-4px">Oldest first. Anything over 7 days is marked for a follow-up with the client.</p><div class="list">' +
      (waiting.length ? waiting.map(proposalRow).join("") : '<p class="muted">Nothing waiting.</p>') + "</div></div>" +
      '<div class="card"><h2>Other open proposals</h2><div class="list">' + (open.length ? open.map(proposalRow).join("") : '<p class="muted">None.</p>') + "</div></div>" +
      '<div class="card"><h2>Signed and closed</h2><div class="list">' + closed.map(proposalRow).join("") + "</div></div>";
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

    return '<a class="back" href="#proposals">← Proposals</a><div class="eyebrow">Proposal</div>' +
      '<h1 class="screen">' + esc(p.name) + "</h1>" +
      '<p class="sub">Proposal #' + p.number + " · " + statusPill(p.status) + " · " + esc(clientName(p.clientId)) + " · " + esc(p.address) + "</p>" +
      '<div class="card"><h2>Current proposal information</h2><dl class="info">' +
      "<div><dt>Client</dt><dd>" + esc(c ? c.name : "") + "</dd></div>" +
      "<div><dt>Contact</dt><dd>" + esc(c ? c.phone + " · " + c.email : "") + "</dd></div>" +
      "<div><dt>Property</dt><dd>" + esc(p.address) + "</dd></div>" +
      "<div><dt>Business unit</dt><dd>" + esc(p.unit) + "</dd></div>" +
      "<div><dt>Current amount (v" + v.v + ")</dt><dd>" + money(v.amount) + "</dd></div>" +
      "<div><dt>Type</dt><dd>" + esc(p.kind) + "</dd></div>" +
      '<div style="grid-column:1/-1"><dt>Scope</dt><dd>' + esc(p.scope) + "</dd></div></dl></div>" +
      '<div class="card"><h2>Versions <span class="new">New</span></h2><p class="muted small" style="margin-top:-4px">Every back-and-forth with the client is kept, newest first.</p><div class="tw"><table><thead><tr><th>Version</th><th>Date</th><th>What changed</th><th class="num">Amount</th></tr></thead><tbody>' + versions + "</tbody></table></div>" +
      (OPEN.indexOf(p.status) > -1 ? '<form data-form="version" data-id="' + p.id + '" class="row" style="margin-top:12px"><div class="grow"><label class="f" for="vn-note">What changed</label><input type="text" id="vn-note" name="note" required placeholder="e.g. Added utility letter"></div><div style="width:140px"><label class="f" for="vn-amt">New amount</label><input type="number" id="vn-amt" name="amount" min="0" step="100" required></div><button class="btn sm ghost" type="submit" style="align-self:flex-end;margin-bottom:4px">Add version</button></form>' : "") +
      "</div>" +
      '<div class="card"><h2>Signing and next step <span class="new">New</span></h2><p class="muted small" style="margin-top:-4px">Replaces the five-task workflow board with the steps that matter.</p><ol class="steps">' + steps + "</ol>" +
      '<p class="small" style="margin:0 0 6px"><b>Who signs the proposal:</b> the client. <span class="ask-tag">Camille too? To confirm</span></p>' +
      '<p class="small" style="margin:0 0 6px"><b>Who signs the contract:</b> the client and Camille.</p>' +
      '<p class="small" style="margin:0 0 12px"><span class="ask-tag">To confirm</span> One document or two: a proposal first, then a separate contract.</p>' +
      '<div class="row">' + action + "</div>" +
      (p.status === "Contract sent" ? '<p class="muted small" style="margin:10px 0 0">When the contract is signed: the project is created from this proposal, Rose C gets an email that setup can start, and the signed PDF is saved in the project folder.</p>' : "") +
      "</div>";
  }

  function projectsView() {
    var units = ["EDP", "MIC", "MTB"];
    var h = '<a class="back" href="#home">← Main Page</a><div class="row between"><h1 class="screen">Projects</h1><span class="btn" style="opacity:.5" title="Same as today">+ Add New Project</span></div><p class="sub">Select a project to open it. In this mockup every project page has the new sections.</p>';
    units.forEach(function (u) {
      var list = S.projects.filter(function (p) { return p.unit === u; });
      if (!list.length) return;
      h += '<div class="group"><div class="group-h">' + u + ' <span class="count">' + list.length + "</span></div>";
      list.forEach(function (p) {
        h += '<a class="pcard" href="#project-' + p.id + '"><div class="row between"><span class="t">' + esc(p.name) + "</span>" + (p.fromSigning ? '<span class="new">Created from signed contract</span>' : p.dealId ? '<span class="new">Created from a deal</span>' : "") + '</div><div class="m">' + esc(p.address) + '</div><div class="m">Project #' + esc(p.number) + " · Client: " + esc(clientName(p.clientId)) + '</div><div class="m">' + esc(p.status) + " · " + esc(p.phase) + "</div></a>";
      });
      h += "</div>";
    });
    return h;
  }

  function sec(title, body, opts) {
    opts = opts || {};
    return '<details class="sec' + (opts.isNew ? " is-new" : "") + (opts.dim ? " dim" : "") + '"' + (opts.open ? " open" : "") + "><summary><span>" + esc(title) + (opts.isNew ? ' <span class="new">New</span>' : "") + (opts.dim ? ' <span class="same">Same as today</span>' : "") + "</span></summary><div class=\"body\">" + body + "</div></details>";
  }

  function projectView(id) {
    var p = project(id);
    if (!p) return notFound();
    var prop = p.proposalId ? proposal(p.proposalId) : null;
    var signedCO = p.changeOrders.filter(function (c) { return c.status === "Signed"; }).reduce(function (a, c) { return a + c.amount; }, 0);
    var pendingCO = p.changeOrders.filter(function (c) { return c.status !== "Signed"; }).reduce(function (a, c) { return a + c.amount; }, 0);

    var wizard = '<div class="wizard">' + ["Project", "Schedule", "Execution", "Operations", "Procurement & Assets", "Review"].map(function (s, i) { return '<span class="' + (i === 0 ? "on" : "") + '"><b>' + (i + 1) + "</b>" + s + "</span>"; }).join("") + "</div>";

    var status = '<div class="status-card"><div class="row between"><b>Project Status</b><span class="small muted">Progress ' + p.progress + '% complete</span></div><div class="grid3">' +
      '<div class="box"><small>Overall Status</small>' + esc(p.status) + '</div><div class="box"><small>Current Phase</small>' + esc(p.phase) + '</div><div class="box"><small>Project Health</small>' + esc(p.health) + "</div></div>" +
      '<div class="box"><small>Detailed Status</small>' + esc(p.detailed) + "</div></div>";

    var deal = p.dealId ? find(S.deals, p.dealId) : null;
    var origin = deal ? '<div class="origin"><b>Created from</b> <a href="#deals">the internal deal "' + esc(deal.name) + '"</a> · no client contract <span class="new">New</span></div>' : prop ? '<div class="origin"><b>Created from</b> <a href="#proposal-' + prop.id + '">Proposal #' + prop.number + " (v" + current(prop).v + ")</a> · contract signed " + fmt(p.signedDate) + ' · <a href="#project-' + p.id + '" data-action="noop">Signed contract in the project folder</a> <span class="new">New</span></div>' : "";

    var details = '<dl class="info"><div><dt>Client</dt><dd>' + esc(clientName(p.clientId)) + "</dd></div><div><dt>Address</dt><dd>" + esc(p.address) + "</dd></div><div><dt>Business unit</dt><dd>" + esc(p.unit) + "</dd></div><div><dt>Project #</dt><dd>" + esc(p.number) + "</dd></div><div><dt>Contract amount</dt><dd>" + money(p.contractAmount) + "</dd></div><div><dt>Contract signed</dt><dd>" + (p.signedDate ? fmt(p.signedDate) : "") + "</dd></div></dl>" +
      (prop ? '<p class="muted small" style="margin:10px 0 0">Client, address, scope and amount came over from the signed proposal. Nothing was typed twice.</p>' : "");

    var coRows = p.dealId ? "" : '<tr><td><b>Original contract</b></td><td>' + (p.signedDate ? "Signed " + fmt(p.signedDate) : "") + '</td><td></td><td class="num">' + money(p.contractAmount) + "</td></tr>";
    p.changeOrders.forEach(function (c) {
      coRows += '<tr class="' + (c.status === "Signed" ? "" : "pending") + '"><td><b>Change order ' + c.n + "</b><br>" + esc(c.what) + "</td><td>" + statusPill(c.status) + '<br><span class="small muted">' + fmt(c.date) + "</span></td><td>" +
        (c.status !== "Signed" ? '<button class="btn sm ghost" data-action="sign-co" data-id="' + p.id + '" data-n="' + c.n + '">Mark signed (demo)</button>' : "") + '</td><td class="num">+' + money(c.amount) + "</td></tr>";
    });
    coRows += '<tr class="total"><td>Running total</td><td class="small muted">Original plus signed change orders</td><td></td><td class="num">' + money(p.contractAmount + signedCO) + "</td></tr>";
    if (pendingCO) coRows += '<tr class="pending"><td colspan="3">Waiting for signature, not in the total yet</td><td class="num">+' + money(pendingCO) + "</td></tr>";
    var co = '<p class="muted small" style="margin-top:0">The original contract stays the same. Each change is its own numbered change order, signed by the client, then added to the total.</p><div class="tw"><table><thead><tr><th>Item</th><th>Status</th><th></th><th class="num">Amount</th></tr></thead><tbody>' + coRows + "</tbody></table></div>" +
      '<form data-form="co" data-id="' + p.id + '" class="row" style="margin-top:12px"><div class="grow"><label class="f" for="co-what">What changed</label><input type="text" id="co-what" name="what" required placeholder="e.g. Add a second exterior outlet"></div><div style="width:140px"><label class="f" for="co-amt">Amount</label><input type="number" id="co-amt" name="amount" min="0" step="50" required></div><button class="btn sm" type="submit" style="align-self:flex-end;margin-bottom:4px">Add and send for signature</button></form>' +
      '<p class="small" style="margin:10px 0 0"><span class="ask-tag">To confirm</span> Who signs a change order: the client only, or Camille too.</p>';

    var t = p.team;
    var team = '<dl class="info">' + [["Executive PM", t.executivePM], ["PM2", t.pm2], ["Construction Admin", t.constructionAdmin], ["Site Super", t.siteSuper], ["Estimator", t.estimator], ["Engineer", t.engineer]]
      .map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + (r[1] ? esc(r[1]) : '<span class="muted">Select</span>') + "</dd></div>"; }).join("") + "</dl>";

    var trades = [];
    p.bids.forEach(function (b) { if (trades.indexOf(b.trade) === -1) trades.push(b.trade); });
    var awarded = p.bids.filter(function (b) { return b.status === "Selected"; });
    var subs = '<p class="muted small" style="margin-top:0">The company doing each trade on this project, once Camille picks it.</p>' +
      (awarded.length ? '<div class="tw"><table><thead><tr><th>Trade</th><th>Company</th><th>Contact</th><th>Phone</th><th class="num">Bid</th></tr></thead><tbody>' + awarded.map(function (b) { var c = contact(b.contactId); return "<tr><td><b>" + esc(b.trade) + "</b></td><td>" + esc(c.company) + "</td><td>" + esc(c.name) + "</td><td>" + esc(c.phone) + '</td><td class="num">' + money(b.amount) + "</td></tr>"; }).join("") + "</tbody></table></div>" : '<p class="muted">No subcontractors picked yet. See the bids below.</p>');
    if (trades.length) {
      subs += '<h3 style="font-size:15px;margin:18px 0 0">Bids</h3><p class="muted small" style="margin:2px 0 0">Who got the bid request, from the bids email account. Camille picks, then mark the pick here.</p>';
      trades.forEach(function (tr) {
        var list = p.bids.filter(function (b) { return b.trade === tr; });
        var picked = list.some(function (b) { return b.status === "Selected"; });
        subs += '<div class="trade-h">' + esc(tr) + ' <span class="muted small">' + list.length + " requested</span></div>" +
          '<div class="tw"><table><thead><tr><th>Company</th><th>Phone</th><th>Requested</th><th>Received</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead><tbody>' +
          list.map(function (b) {
            var c = contact(b.contactId);
            var btn = !picked && b.status === "Received" ? '<button class="btn sm ghost" data-action="award" data-id="' + p.id + '" data-c="' + b.contactId + '" data-t="' + esc(tr) + '">Camille\'s pick</button>' : "";
            return "<tr><td>" + esc(c.company) + '<br><span class="small muted">' + esc(c.name) + "</span></td><td>" + esc(c.phone) + "</td><td>" + fmt(b.requested) + "</td><td>" + (b.received ? fmt(b.received) : '<span class="muted">Waiting</span>') + '</td><td class="num">' + money(b.amount) + "</td><td>" + statusPill(b.status) + "</td><td>" + btn + "</td></tr>";
          }).join("") + "</tbody></table></div>";
      });
    } else {
      subs += '<p class="muted small">No bids requested on this project yet.</p>';
    }

    var cts = '<p class="muted small" style="margin-top:0">Everyone tied to this project, shown right on the project. Awarded subcontractors are listed above.</p><div class="tw"><table><thead><tr><th>Name</th><th>Role</th><th>Phone</th><th>Email</th></tr></thead><tbody>' +
      p.contactIds.map(function (cid) { var c = contact(cid); return "<tr><td><b>" + esc(c.name) + "</b>" + (c.company ? '<br><span class="small muted">' + esc(c.company) + "</span>" : "") + "</td><td>" + esc(c.role) + "</td><td>" + esc(c.phone) + '</td><td class="small">' + esc(c.email) + "</td></tr>"; }).join("") + "</tbody></table></div>";

    var pms = S.permits.filter(function (x) { return x.projectId === p.id; });
    var permits = pms.length ? '<div class="list">' + pms.map(function (x) {
      var n = x.notes[0];
      return '<div class="item"><div><div class="t">' + esc(x.type) + " · " + esc(x.number) + '</div><div class="m">' + (n ? "Latest note " + fmt(n.date) + ": " + esc(n.text) : "No notes yet") + '</div></div><div class="r">' + statusPill(x.status) + '<a class="btn sm ghost" href="#permits" data-goto="' + x.id + '">Open in check-in</a></div></div>';
    }).join("") + "</div>" : '<p class="muted">No permits on this project.</p>';

    return '<a class="back" href="#projects">← Projects</a><h1 class="page-title" style="margin:6px 0 2px">' + esc(p.name) + '</h1><p class="sub" style="text-align:center">Project #' + esc(p.number) + " · " + esc(p.unit) + "</p>" + wizard + status + origin +
      sec("Project Details", details, { open: true }) +
      sec("Contract & Change Orders", co, { open: true, isNew: true }) +
      sec("Project Team", team, { open: true, dim: true }) +
      sec("Subcontractors", subs, { open: true, isNew: true }) +
      sec("Project Contacts", cts, { open: true, isNew: true }) +
      sec("Permits", permits, { open: true, isNew: true }) +
      sec("Scope of Work", '<p class="muted">Same as today.</p>', { dim: true }) +
      sec("Property Details", '<p class="muted">Same as today.</p>', { dim: true }) +
      sec("Weekly Wins", '<p class="muted">Same as today.</p>', { dim: true });
  }

  var CHECKS = ["No change", "New comments", "Inspection scheduled", "Failed inspection", "Approved"];

  function permitCard(x) {
    var pj = project(x.projectId);
    var n = x.notes[0];
    var old = !n || daysSince(n.date) > 14;
    var latest = n
      ? '<div class="latest' + (old ? " old" : "") + '"><div class="lh"><span>Latest note · ' + fmt(n.date) + " · " + ago(n.date) + " · " + esc(n.by) + "</span>" + (old ? '<span class="pill amber">Over 2 weeks old</span>' : "") + "</div><p>" + esc(n.text) + '</p><div class="chips"><span>' + esc(n.check) + "</span>" + (n.inspection ? "<span>Inspection: " + esc(n.inspection) + "</span>" : "") + (n.flag ? "<span>Flagged to PM</span>" : "") + (n.row ? "<span>Durham ROW request sent</span>" : "") + "</div></div>"
      : '<div class="latest none"><div class="lh">No notes yet on this permit</div></div>';
    var hist = x.notes.length > 1 ? '<details class="history"><summary>Note history (' + x.notes.length + ')</summary><ol class="hist">' + x.notes.map(function (h) {
      return '<li><div class="hd">' + fmtLong(h.date) + " · " + esc(h.time || "") + " · " + esc(h.by) + " · " + esc(h.check) + "</div>" + esc(h.text) + "</li>";
    }).join("") + "</ol></details>" : "";
    var fid = "n-" + x.id;
    return '<article class="permit" id="permit-' + x.id + '"><div class="row between"><div><h3>' + esc(x.address) + '</h3><div class="row" style="gap:6px;margin-top:4px"><span class="tag">' + esc(x.type) + '</span><span class="small muted">' + esc(x.number) + ' · <a href="#project-' + pj.id + '">' + esc(pj.name) + "</a></span></div></div>" + statusPill(x.status) + "</div>" +
      '<div class="portal"><span><b>' + esc(x.portal) + '</b><br><span class="small muted">Portal logins are kept in the password manager, not on this page.</span></span><span class="btn sm ghost" style="opacity:.6">Open portal</span></div>' +
      latest +
      '<form data-form="note" data-id="' + x.id + '" class="note-box"><label class="f" for="' + fid + '"><b style="color:var(--navy)">Add today\'s update</b></label><textarea id="' + fid + '" name="text" required placeholder="Review comments, results, follow-ups"></textarea>' +
      '<div class="row" style="margin-top:8px"><div class="grow"><label class="f" for="' + fid + '-c">Today\'s check</label><select id="' + fid + '-c" name="check">' + CHECKS.map(function (c) { return "<option>" + c + "</option>"; }).join("") + '</select></div><button class="btn" type="submit" style="align-self:flex-end">Save update</button></div>' +
      '<details class="more"><summary>More fields</summary><div class="fgrid"><div><label class="f" for="' + fid + '-i">Inspection requested</label><input type="text" id="' + fid + '-i" name="inspection" placeholder="e.g. Footing, 11/3"></div><div><label class="f" for="' + fid + '-d">Command Center direction</label><input type="text" id="' + fid + '-d" name="direction" placeholder="What to schedule today"></div>' +
      '<label class="check"><input type="checkbox" name="flag"> Flag to PM</label>' + (x.durham ? '<label class="check"><input type="checkbox" name="row"> Durham ROW request submitted</label>' : "") + "</div></details></form>" +
      hist + "</article>";
  }

  var PERMIT_TYPES = ["Building", "Electrical", "Plumbing", "Mechanical", "Grading", "Right of Way", "Change of Use", "Sewer Tap"];
  var PERMIT_STATUSES = ["Requested", "In Review", "Issued", "Inspections"];

  function uniq(list) { return list.filter(function (v, i) { return v && list.indexOf(v) === i; }).sort(); }
  function options(id, list) { return '<datalist id="' + id + '">' + list.map(function (v) { return '<option value="' + esc(v) + '">'; }).join("") + "</datalist>"; }

  function addPermitForm() {
    var types = uniq(PERMIT_TYPES.concat(S.permits.map(function (x) { return x.type; })));
    var places = uniq(S.permits.map(function (x) { return x.jurisdiction; }));
    var portals = uniq(S.permits.map(function (x) { return x.portal; }));
    return '<details class="logform"><summary>+ Add a permit <span class="new">New</span></summary><div class="body">' +
      '<p class="muted small" style="margin-top:0">Enter a new permit once. It shows on this check-in and on its project page.</p>' +
      '<form data-form="permit"><div class="fgrid">' +
      '<div class="full"><label class="f" for="ap-proj">Project</label><select id="ap-proj" name="project" required>' + S.projects.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + "</option>"; }).join("") + "</select></div>" +
      '<div><label class="f" for="ap-type">Permit type</label><input type="text" id="ap-type" name="type" list="ap-types" required placeholder="e.g. Building">' + options("ap-types", types) + "</div>" +
      '<div><label class="f" for="ap-num">Permit number</label><input type="text" id="ap-num" name="number" placeholder="e.g. BLD-26-1201"></div>' +
      '<div><label class="f" for="ap-place">City or county</label><input type="text" id="ap-place" name="jurisdiction" list="ap-places" required placeholder="e.g. Durham">' + options("ap-places", places) + "</div>" +
      '<div><label class="f" for="ap-status">Status</label><select id="ap-status" name="status">' + PERMIT_STATUSES.map(function (s) { return "<option" + (s === "In Review" ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select></div>" +
      '<div><label class="f" for="ap-portal">Portal</label><input type="text" id="ap-portal" name="portal" list="ap-portals" required placeholder="e.g. Durham LDO portal">' + options("ap-portals", portals) + "</div>" +
      '<div><label class="f" for="ap-link">Portal link</label><input type="text" id="ap-link" name="link" inputmode="url" placeholder="https://"></div>' +
      '<div class="full small muted">Portal logins go in the password manager, not here.</div>' +
      '</div><div class="row" style="margin-top:12px"><button class="btn" type="submit">Add to the check-in</button></div></form></div></details>';
  }

  function permitsView() {
    var updatedToday = S.permits.filter(function (x) { return x.notes[0] && x.notes[0].date === window.DEMO.today; }).length;
    var recent = S.permits.slice().sort(function (a, b) {
      var ad = a.notes[0] ? a.notes[0].date : "0000", bd = b.notes[0] ? b.notes[0].date : "0000";
      return ad < bd ? 1 : ad > bd ? -1 : 0;
    });
    var groups = {};
    S.permits.forEach(function (x) { (groups[x.jurisdiction] = groups[x.jurisdiction] || []).push(x); });
    var h = '<a class="back" href="#home">← Main Page</a><h1 class="screen">Daily Permit &amp; Inspection Check-In</h1><p class="sub">Each permit opens on its latest note, whatever day it was written. Add today\'s update below it.</p>' +
      '<details class="sec"><summary><span>Daily check-in steps <span class="same">Same as today</span></span></summary><div class="body"><ol class="small" style="margin:0;padding-left:18px"><li>Check the Command Center for today\'s direction.</li><li>Durham ROW, by 7:30 a.m.: submit a ROW request for every Durham site working in the ROW.</li><li>Check each portal for status, new review comments and inspection results.</li><li>Schedule the inspections directed.</li><li>Add a short note on each permit.</li><li>Flag failed inspections or new review comments to the PM.</li></ol></div></details>' +
      '<div class="card"><div class="row between"><b>' + fmtLong(window.DEMO.today) + '</b><span class="pill">' + updatedToday + " of " + S.permits.length + ' updated today</span></div></div>' +
      addPermitForm() +
      '<div class="card hl"><h2>Recently updated <span class="new">New</span></h2><p class="muted small" style="margin-top:-4px">Newest first. Tap one to jump to it. No need to remember the date.</p><div class="recent">' +
      recent.map(function (x) {
        var n = x.notes[0];
        var old = !n || daysSince(n.date) > 14;
        return '<button type="button" data-action="goto-permit" data-id="' + x.id + '"><span><b>' + esc(x.address) + "</b> · " + esc(x.type) + '</span><span class="' + (old ? "age-old" : "muted") + '">' + (n ? fmt(n.date) + " · " + ago(n.date) : "No notes yet") + "</span></button>";
      }).join("") + "</div></div>";
    Object.keys(groups).sort().forEach(function (j) {
      h += '<div class="jur">' + esc(j) + "</div>" + groups[j].map(permitCard).join("");
    });
    return h;
  }

  function notFound() { return '<a class="back" href="#home">← Main Page</a><p>That page is not in the mockup.</p>'; }

  // Router
  var pendingScroll = null;
  function render() {
    var hash = (location.hash || "#home").slice(1);
    var html;
    if (hash === "home" || hash === "") html = home();
    else if (hash === "proposals") html = proposalsView("proposals");
    else if (hash === "deals") html = proposalsView("deals");
    else if (hash.indexOf("proposal-") === 0) html = proposalDetail(hash.slice(9));
    else if (hash === "projects") html = projectsView();
    else if (hash.indexOf("project-") === 0) html = projectView(hash.slice(8));
    else if (hash === "permits") html = permitsView();
    else html = notFound();
    document.getElementById("app").innerHTML = html;
    if (pendingScroll) { var id = pendingScroll; pendingScroll = null; setTimeout(function () { gotoPermit(id); }, 30); }
    else window.scrollTo(0, 0);
  }

  function gotoPermit(id) {
    var el = document.getElementById("permit-" + id);
    if (!el) return;
    el.scrollIntoView({ block: "start" });
    el.classList.add("flash");
    setTimeout(function () { el.classList.remove("flash"); }, 1800);
  }

  var toastTimer;
  function toast(msg) {
    var t = document.getElementById("toast");
    t.innerHTML = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 6500);
  }

  function nextProjectNumber(unit) {
    var n = S.projects.filter(function (p) { return p.unit === unit; }).length + 1;
    return unit + "-26-12-" + ("00" + n).slice(-3);
  }

  // Actions
  document.addEventListener("click", function (e) {
    var go = e.target.closest("[data-goto]");
    if (go) { pendingScroll = go.getAttribute("data-goto"); if (location.hash === "#permits") { e.preventDefault(); render(); } return; }
    var b = e.target.closest("[data-action]");
    if (!b) return;
    var a = b.getAttribute("data-action"), id = b.getAttribute("data-id");
    if (a === "noop") { e.preventDefault(); toast("In the live version this opens the project folder in Google Drive."); return; }
    if (a === "reset") { try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ } S = fresh(); render(); toast("Demo data reset."); return; }
    if (a === "goto-permit") { gotoPermit(id); return; }
    if (a === "mark-sent") { var p0 = proposal(id); p0.status = "Sent"; p0.sentDate = window.DEMO.today; save(); render(); toast("Marked sent. It now shows in \"Waiting for signature\"."); return; }
    if (a === "approve") { var p = proposal(id); p.status = "Client approved"; p.approvedDate = window.DEMO.today; save(); render(); toast("Marked client approved. Next: send the contract for signature."); return; }
    if (a === "send-contract") { var p2 = proposal(id); p2.status = "Contract sent"; p2.contractSentDate = window.DEMO.today; save(); render(); toast("Contract sent for signature. It now shows in \"Waiting for signature\"."); return; }
    if (a === "sign-contract") {
      var pr = proposal(id), v = current(pr);
      var np = { id: "pr" + (S.projects.length + 1) + "x", name: pr.name, address: pr.address, unit: pr.unit === "Real Estate" ? "EDP" : pr.unit, number: "", clientId: pr.clientId,
        status: "Active", phase: "Pre-Construction", health: "On Track", progress: 0, proposalId: pr.id, contractAmount: v.amount, signedDate: window.DEMO.today,
        detailed: "Created from the signed contract. Project setup starting.", fromSigning: true,
        team: { executivePM: "Camille P.", pm2: "", constructionAdmin: "Rose C.", siteSuper: "", estimator: "", engineer: "" },
        changeOrders: [], bids: [], contactIds: [pr.clientId] };
      np.number = nextProjectNumber(np.unit);
      S.projects.push(np);
      pr.status = "Contract signed"; pr.signedDate = window.DEMO.today; pr.projectId = np.id;
      save();
      location.hash = "#project-" + np.id;
      toast("<b>Contract signed.</b> Project created from the proposal, Rose C emailed that setup can start, and the signed PDF saved in the project folder.");
      return;
    }
    if (a === "deal-to-project") {
      var dl = find(S.deals, id);
      var np2 = { id: "pr" + (S.projects.length + 1) + "d", name: dl.name, address: dl.address, unit: dl.unit === "Real Estate" ? "EDP" : dl.unit, number: "", clientId: dl.clientId || "",
        status: "Active", phase: "Pre-Construction", health: "On Track", progress: 0, proposalId: "", dealId: dl.id, contractAmount: 0, signedDate: "",
        detailed: "Created from an internal deal. Project setup starting.",
        team: { executivePM: "Camille P.", pm2: "", constructionAdmin: "Rose C.", siteSuper: "", estimator: "", engineer: "" },
        changeOrders: [], bids: [], contactIds: dl.clientId ? [dl.clientId] : [] };
      np2.number = nextProjectNumber(np2.unit);
      S.projects.push(np2); dl.projectId = np2.id; dl.stage = "Project created"; dl.next = "Project setup";
      save(); location.hash = "#project-" + np2.id; toast("<b>Project created from the deal.</b> Name and address came over, and Rose C is emailed that setup can start.");
      return;
    }
    if (a === "award") {
      var pj = project(id), trd = b.getAttribute("data-t"), cid = b.getAttribute("data-c");
      pj.bids.forEach(function (x) { if (x.trade === trd) x.status = x.contactId === cid ? "Selected" : "Not selected"; });
      save(); render(); toast(esc(trd) + ": " + esc(contact(cid).company) + " is now listed under Subcontractors.");
      return;
    }
    if (a === "sign-co") {
      var pj2 = project(id), n = Number(b.getAttribute("data-n"));
      pj2.changeOrders.forEach(function (c) { if (c.n === n) { c.status = "Signed"; c.date = window.DEMO.today; } });
      save(); render(); toast("Change order " + n + " signed. Running total updated.");
    }
  });

  document.addEventListener("submit", function (e) {
    var f = e.target, kind = f.getAttribute("data-form");
    if (!kind) return;
    e.preventDefault();
    var id = f.getAttribute("data-id"), fd = new FormData(f);
    if (kind === "note") {
      var x = find(S.permits, id);
      x.notes.unshift({ date: window.DEMO.today, time: nowTime(), by: "Rose C.", check: fd.get("check"), text: fd.get("text"), inspection: fd.get("inspection") || "", direction: fd.get("direction") || "", flag: !!fd.get("flag"), row: !!fd.get("row") });
      save(); pendingScroll = id; render(); toast("Saved. This is now the latest note and stays on top until the next update.");
    } else if (kind === "permit") {
      var pj = project(fd.get("project")), place = String(fd.get("jurisdiction")).trim();
      var np = { id: "pm" + Date.now(), projectId: pj.id, address: pj.address.split(",")[0], jurisdiction: place, type: String(fd.get("type")).trim(),
        number: fd.get("number") || "Number to come", portal: fd.get("portal"), link: fd.get("link") || "", status: fd.get("status"), durham: /durham/i.test(place), notes: [] };
      S.permits.push(np);
      save(); pendingScroll = np.id; render(); toast("<b>Permit added.</b> It shows on this check-in and on the project page, so it's entered once.");
    } else if (kind === "co") {
      var p = project(id);
      p.changeOrders.push({ n: p.changeOrders.length + 1, what: fd.get("what"), amount: Number(fd.get("amount")), status: "Waiting for signature", date: window.DEMO.today });
      save(); render(); toast("Change order added and sent for signature. It joins the total once signed.");
    } else if (kind === "version") {
      var pr = proposal(id);
      pr.versions.push({ v: current(pr).v + 1, date: window.DEMO.today, amount: Number(fd.get("amount")), note: fd.get("note") });
      if (pr.status === "Draft") pr.status = "Sent";
      save(); render(); toast("New version saved. Earlier versions are kept below it.");
    } else if (kind === "log") {
      var num = Math.max.apply(null, S.proposals.map(function (q) { return q.number; })) + 1;
      S.proposals.unshift({ id: "p" + num, number: num, name: fd.get("name"), clientId: fd.get("client"), address: "", unit: "EDP", kind: "Custom, " + String(fd.get("how")).toLowerCase(),
        scope: "Logged by hand.", status: "Sent", sentDate: fd.get("date") || window.DEMO.today,
        versions: [{ v: 1, date: fd.get("date") || window.DEMO.today, amount: Number(fd.get("amount") || 0), note: "Logged after sending" }] });
      save(); render(); toast("Added. It now shows in \"Waiting for signature\".");
    }
  });

  window.addEventListener("hashchange", render);
  load();
  render();
})();
