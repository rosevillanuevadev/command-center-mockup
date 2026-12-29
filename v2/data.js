// Demo data only. Every name, address, phone number and amount here is made up.
window.DEMO = {
  today: "2026-12-23",

  contacts: [
    { id: "c1", name: "Dana Whitfield", company: "", role: "Client", phone: "919-555-0101", email: "dana.whitfield@example.com" },
    { id: "c2", name: "Grant Mosley", company: "Harbor Lane Homes LLC", role: "Client", phone: "919-555-0102", email: "grant@harborlane.example.com" },
    { id: "c3", name: "Priya Raman", company: "", role: "Client", phone: "984-555-0103", email: "priya.raman@example.com" },
    { id: "c4", name: "Leon Castillo", company: "", role: "Client", phone: "919-555-0104", email: "leon.castillo@example.com" },
    { id: "c5", name: "Simone Avery", company: "Northgate Retail Group", role: "Client", phone: "336-555-0105", email: "simone@northgate.example.com" },
    { id: "c6", name: "Tessa Monroe", company: "", role: "Client", phone: "919-555-0106", email: "tessa.monroe@example.com" },
    { id: "c7", name: "Marcus Ellery", company: "Willow Bend Cafe", role: "Client", phone: "919-555-0107", email: "marcus@willowbend.example.com" },
    { id: "c8", name: "Ana Kessler", company: "", role: "Client", phone: "919-555-0108", email: "ana.kessler@example.com" },
    { id: "c9", name: "Ruth Okafor", company: "Okafor Design Studio", role: "Architect", phone: "919-555-0110", email: "ruth@okafordesign.example.com" },
    { id: "c10", name: "Ben Tran", company: "Tran Civil Group", role: "Civil Engineer", phone: "919-555-0111", email: "ben@trancivil.example.com" },
    { id: "c11", name: "Greg Hollis", company: "Town of Apex", role: "Building Inspector", phone: "919-555-0112", email: "ghollis@apex.example.gov" },
    { id: "c12", name: "Nadia Cole", company: "City of Durham", role: "Plan Reviewer", phone: "919-555-0113", email: "ncole@durham.example.gov" },
    { id: "c13", name: "Paul Webber", company: "Town of Cary", role: "Zoning", phone: "919-555-0114", email: "pwebber@cary.example.gov" },
    { id: "c14", name: "Ivy Burke", company: "Burke Surveying", role: "Surveyor", phone: "919-555-0115", email: "ivy@burkesurvey.example.com" },
    { id: "c15", name: "Hannah Lowe", company: "", role: "Client", phone: "919-555-0116", email: "hannah.lowe@example.com" },

    { id: "s1", name: "Luis Ortega", company: "Triangle Air Systems", role: "Subcontractor", trade: "Mechanical", phone: "919-555-0121", email: "luis@triangleair.example.com" },
    { id: "s2", name: "Kara Simms", company: "Bright Line Electric", role: "Subcontractor", trade: "Electrical", phone: "919-555-0122", email: "kara@brightline.example.com" },
    { id: "s3", name: "Dev Patel", company: "Crestview Plumbing", role: "Subcontractor", trade: "Plumbing", phone: "919-555-0123", email: "dev@crestview.example.com" },
    { id: "s4", name: "Ray Dunn", company: "Pinecrest HVAC", role: "Subcontractor", trade: "Mechanical", phone: "919-555-0124", email: "ray@pinecresthvac.example.com" },
    { id: "s5", name: "Mia Chen", company: "Volt Works Electric", role: "Subcontractor", trade: "Electrical", phone: "919-555-0125", email: "mia@voltworks.example.com" },
    { id: "s6", name: "Omar Haddad", company: "Neuse River Plumbing", role: "Subcontractor", trade: "Plumbing", phone: "919-555-0126", email: "omar@neuseriver.example.com" },
    { id: "s7", name: "Jen Rowe", company: "Capitol Mechanical", role: "Subcontractor", trade: "Mechanical", phone: "919-555-0127", email: "jen@capitolmech.example.com" },
    { id: "s8", name: "Tom Fuller", company: "Ampere Electrical Contractors", role: "Subcontractor", trade: "Electrical", phone: "919-555-0128", email: "tom@ampere.example.com" },
    { id: "s9", name: "Eli Brooks", company: "Old Town Framing", role: "Subcontractor", trade: "Framing", phone: "919-555-0129", email: "eli@oldtownframing.example.com" }
  ],

  deals: [
    { id: "d1", name: "Cedar Grove ADU", address: "31 Cedar Grove Rd, Hillsborough", unit: "EDP", clientId: "c15", stage: "Ready for proposal", next: "Write proposal", due: "2026-12-28" },
    { id: "d2", name: "Willow Bend retail space search", address: "Downtown Raleigh, 1,500 to 2,000 sq ft", unit: "Real Estate", clientId: "c7", stage: "Property search", next: "Contact 3 brokers, send LOIs", due: "2027-01-08" },
    { id: "d3", name: "Hillsborough infill lots", address: "Orange Grove St, Hillsborough", unit: "EDP", clientId: "", stage: "Discovery", next: "Site visit", due: "2027-01-12" }
  ],

  // Status flow: Draft, Sent, Negotiating, Client approved, Contract sent, Contract signed.
  // Closed: Declined, Expired, Withdrawn.
  proposals: [
    { id: "p11", number: 11, name: "Willow Bend Cafe - Raleigh", clientId: "c7", address: "210 Glenwood Ave, Raleigh", unit: "EDP",
      kind: "Custom, sent by hand in SignWell", scope: "Design and permitting for the cafe build-out. Project management tabled until permits are issued.",
      status: "Contract sent", sentDate: "2026-12-01", contractSentDate: "2026-12-19",
      versions: [
        { v: 1, date: "2026-12-01", amount: 18500, note: "Design, permitting and project management" },
        { v: 2, date: "2026-12-12", amount: 16900, note: "Project management taken out, to revisit after permits" }
      ] },
    { id: "p12", number: 12, name: "Kessler Farm - Clearing & Grading", clientId: "c8", address: "4400 Kessler Farm Rd, Wake Forest", unit: "MIC",
      kind: "Custom, sent by hand in SignWell", scope: "Land clearing and rough grading for a new home site.",
      status: "Sent", sentDate: "2026-12-22",
      versions: [ { v: 1, date: "2026-12-22", amount: 24000, note: "First version" } ] },
    { id: "p13", number: 13, name: "Kessler Farm - Design & Permitting", clientId: "c8", address: "4400 Kessler Farm Rd, Wake Forest", unit: "EDP",
      kind: "Standard template: Custom Design & Permitting", scope: "House design, permitting, and optional project management.",
      status: "Sent", sentDate: "2026-12-22",
      versions: [ { v: 1, date: "2026-12-22", amount: 14500, note: "First version" } ] },
    { id: "p9", number: 9, name: "Oakmont Duplex - Raleigh", clientId: "c2", address: "1880 Oakmont Dr, Raleigh", unit: "EDP",
      kind: "Standard template: Custom Design & Permitting", scope: "Duplex design and permitting.",
      status: "Sent", sentDate: "2026-12-08",
      versions: [ { v: 1, date: "2026-12-08", amount: 21000, note: "First version" } ] },
    { id: "p8", number: 8, name: "Lot 3 Sweetgum Ct - Holly Springs", clientId: "c3", address: "Lot 3 Sweetgum Ct, Holly Springs", unit: "EDP",
      kind: "Standard template: Feasibility & Due Diligence", scope: "Feasibility and due diligence before purchase.",
      status: "Negotiating", sentDate: "2026-11-20",
      versions: [
        { v: 1, date: "2026-11-20", amount: 6500, note: "First version" },
        { v: 2, date: "2026-12-05", amount: 5900, note: "Survey taken out, client has one" },
        { v: 3, date: "2026-12-16", amount: 6200, note: "Added utility capacity letter" }
      ] },
    { id: "p7", number: 7, name: "418 Magnolia Ridge Dr - Apex", clientId: "c1", address: "418 Magnolia Ridge Dr, Apex", unit: "EDP",
      kind: "Standard template: Owner's Representative", scope: "Renovation and porch addition.",
      status: "Contract signed", sentDate: "2026-09-18", contractSentDate: "2026-09-29", signedDate: "2026-10-02", projectId: "pr1",
      versions: [
        { v: 1, date: "2026-09-18", amount: 32500, note: "First version" },
        { v: 2, date: "2026-09-26", amount: 30000, note: "Client supplies tile and fixtures" }
      ] },
    { id: "p6", number: 6, name: "77 Brightleaf Ct - Durham", clientId: "c2", address: "77 Brightleaf Ct, Durham", unit: "EDP",
      kind: "Standard template: Construction Management", scope: "New single-family home.",
      status: "Contract signed", sentDate: "2026-10-20", contractSentDate: "2026-11-02", signedDate: "2026-11-06", projectId: "pr2",
      versions: [ { v: 1, date: "2026-10-20", amount: 48500, note: "First version" } ] },
    { id: "p5", number: 5, name: "Hillcrest Retail Pad - Garner", clientId: "c5", address: "Hillcrest Rd, Garner", unit: "EDP",
      kind: "Standard template: Entitlements", scope: "Rezoning and site plan.", status: "Declined", sentDate: "2026-10-02",
      versions: [ { v: 1, date: "2026-10-02", amount: 38000, note: "First version" } ] }
  ],

  team: ["Camille P.", "Rose C.", "Odosa E."],

  projects: [
    { id: "pr1", name: "418 Magnolia Ridge Dr - Apex", address: "418 Magnolia Ridge Dr, Apex", unit: "EDP", number: "EDP-26-10-001",
      clientId: "c1", status: "Active", phase: "Construction", health: "On Track", progress: 62, proposalId: "p7",
      contractAmount: 30000, signedDate: "2026-10-02",
      detailed: "12/18 Framing inspection passed. Insulation next, inspection requested for 12/29. Client picked iron porch railing (change order 1).",
      team: { executivePM: "Camille P.", pm2: "", constructionAdmin: "Rose C.", siteSuper: "Andre Lewis", estimator: "", engineer: "Ben Tran" },
      changeOrders: [
        { n: 1, what: "Porch railing in iron instead of wood", amount: 5000, status: "Signed", date: "2026-11-12" },
        { n: 2, what: "Kitchen lighting upgraded to recessed LEDs", amount: 2000, status: "Signed", date: "2026-12-03" },
        { n: 3, what: "Exterior outlet at the rear deck", amount: 650, status: "Waiting for signature", date: "2026-12-21" }
      ],
      bids: [
        { trade: "Mechanical", contactId: "s1", requested: "2026-10-06", received: "2026-10-10", amount: 9800, status: "Selected" },
        { trade: "Mechanical", contactId: "s4", requested: "2026-10-06", received: "2026-10-12", amount: 11200, status: "Not selected" },
        { trade: "Electrical", contactId: "s2", requested: "2026-10-06", received: "2026-10-09", amount: 7450, status: "Selected" },
        { trade: "Electrical", contactId: "s8", requested: "2026-10-06", received: "2026-10-13", amount: 8100, status: "Not selected" },
        { trade: "Plumbing", contactId: "s3", requested: "2026-10-06", received: "2026-10-11", amount: 6900, status: "Selected" },
        { trade: "Plumbing", contactId: "s6", requested: "2026-10-06", received: "2026-10-14", amount: 7300, status: "Not selected" },
        { trade: "Framing", contactId: "s9", requested: "2026-10-06", received: "2026-10-08", amount: 4200, status: "Selected" }
      ],
      contactIds: ["c1", "c9", "c11", "c10"] },

    { id: "pr2", name: "77 Brightleaf Ct - Durham", address: "77 Brightleaf Ct, Durham", unit: "EDP", number: "EDP-26-11-002",
      clientId: "c2", status: "Active", phase: "Permitting", health: "Watch", progress: 18, proposalId: "p6",
      contractAmount: 48500, signedDate: "2026-11-06",
      detailed: "Second review comments in. Architect revising the stair detail. MEP bids out to 8 companies, 5 back.",
      team: { executivePM: "Camille P.", pm2: "", constructionAdmin: "Rose C.", siteSuper: "", estimator: "", engineer: "Ben Tran" },
      changeOrders: [],
      bids: [
        { trade: "Mechanical", contactId: "s1", requested: "2026-12-10", received: "2026-12-15", amount: 12400, status: "Received" },
        { trade: "Mechanical", contactId: "s4", requested: "2026-12-10", received: "2026-12-17", amount: 13050, status: "Received" },
        { trade: "Mechanical", contactId: "s7", requested: "2026-12-10", received: "", amount: null, status: "Requested" },
        { trade: "Electrical", contactId: "s2", requested: "2026-12-10", received: "2026-12-14", amount: 9900, status: "Received" },
        { trade: "Electrical", contactId: "s5", requested: "2026-12-10", received: "2026-12-18", amount: 9350, status: "Received" },
        { trade: "Electrical", contactId: "s8", requested: "2026-12-10", received: "", amount: null, status: "Requested" },
        { trade: "Plumbing", contactId: "s3", requested: "2026-12-10", received: "2026-12-16", amount: 8200, status: "Received" },
        { trade: "Plumbing", contactId: "s6", requested: "2026-12-10", received: "", amount: null, status: "Requested" }
      ],
      contactIds: ["c2", "c9", "c10", "c12"] },

    { id: "pr3", name: "1209 Harlow Ave - Cary", address: "1209 Harlow Ave, Cary", unit: "MTB", number: "MTB-26-11-003",
      clientId: "c3", status: "Active", phase: "Design", health: "On Track", progress: 35, proposalId: "",
      contractAmount: 12800, signedDate: "2026-11-14",
      detailed: "Change of use application in review. Zoning asked for an updated parking count.",
      team: { executivePM: "Camille P.", pm2: "", constructionAdmin: "Rose C.", siteSuper: "", estimator: "", engineer: "" },
      changeOrders: [ { n: 1, what: "Second bathroom exhaust fan", amount: 900, status: "Signed", date: "2026-12-09" } ],
      bids: [],
      contactIds: ["c3", "c13", "c14"] },

    { id: "pr4", name: "52 Pine Hollow Ln - Chapel Hill", address: "52 Pine Hollow Ln, Chapel Hill", unit: "MIC", number: "MIC-26-12-001",
      clientId: "c4", status: "Active", phase: "Construction", health: "At Risk", progress: 48, proposalId: "",
      contractAmount: 72000, signedDate: "2026-12-01",
      detailed: "Sewer tap application waiting on the fee invoice. Extra 40 ft of line needed (change order 1).",
      team: { executivePM: "Camille P.", pm2: "", constructionAdmin: "Rose C.", siteSuper: "Andre Lewis", estimator: "", engineer: "Ben Tran" },
      changeOrders: [ { n: 1, what: "Extend sewer line 40 ft to the new tap location", amount: 6400, status: "Waiting for signature", date: "2026-12-18" } ],
      bids: [],
      contactIds: ["c4", "c10"] },

    { id: "pr5", name: "600 Mill Creek Rd - Burlington", address: "600 Mill Creek Rd, Burlington", unit: "MTB", number: "MTB-26-12-002",
      clientId: "c5", status: "Active", phase: "Construction", health: "On Track", progress: 71, proposalId: "",
      contractAmount: 26500, signedDate: "2026-10-28",
      detailed: "Permit issued 12/21. Card posted on site.",
      team: { executivePM: "Camille P.", pm2: "", constructionAdmin: "Rose C.", siteSuper: "Andre Lewis", estimator: "", engineer: "" },
      changeOrders: [],
      bids: [ { trade: "Electrical", contactId: "s5", requested: "2026-11-02", received: "2026-11-05", amount: 5600, status: "Selected" } ],
      contactIds: ["c5"] },

    { id: "pr6", name: "915 Fernwood St - Durham", address: "915 Fernwood St, Durham", unit: "MIC", number: "MIC-26-12-003",
      clientId: "c6", status: "Active", phase: "Permitting", health: "On Track", progress: 10, proposalId: "",
      contractAmount: 18900, signedDate: "2026-12-11",
      detailed: "Building permit submitted. No review comments yet.",
      team: { executivePM: "Camille P.", pm2: "", constructionAdmin: "Rose C.", siteSuper: "", estimator: "", engineer: "" },
      changeOrders: [],
      bids: [],
      contactIds: ["c6", "c12"] }
  ],

  permits: [
    { id: "pm1", projectId: "pr1", address: "418 Magnolia Ridge Dr", jurisdiction: "Apex", type: "Building", number: "BLD-26-1184", portal: "Town of Apex permit portal", status: "Inspections", durham: false,
      nextInspection: { what: "Insulation", date: "2026-12-29" },
      notes: [
        { date: "2026-12-18", time: "8:12 AM", by: "Rose C.", check: "Inspection scheduled", text: "Framing inspection passed. Insulation inspection requested for 12/29.", inspection: "Insulation, 12/29", direction: "", flag: false },
        { date: "2026-12-04", time: "9:40 AM", by: "Rose C.", check: "Inspection scheduled", text: "Framing inspection requested for 12/17.", inspection: "Framing, 12/17", direction: "Schedule framing", flag: false },
        { date: "2026-11-20", time: "8:05 AM", by: "Rose C.", check: "No change", text: "Footing passed 11/19.", inspection: "", direction: "", flag: false }
      ] },
    { id: "pm8", projectId: "pr1", address: "418 Magnolia Ridge Dr", jurisdiction: "Apex", type: "Electrical", number: "ELE-26-0761", portal: "Town of Apex permit portal", status: "Inspections", durham: false,
      notes: [ { date: "2026-12-15", time: "10:02 AM", by: "Rose C.", check: "Approved", text: "Electrical rough-in passed.", inspection: "", direction: "", flag: false } ] },
    { id: "pm2", projectId: "pr2", address: "77 Brightleaf Ct", jurisdiction: "Durham", type: "Building", number: "RES-26-0931", portal: "Durham LDO portal", status: "In Review", durham: true,
      notes: [
        { date: "2026-11-28", time: "7:55 AM", by: "Rose C.", check: "New comments", text: "Second review comments posted: revise the stair detail and add a guard height note. Sent to the architect.", inspection: "", direction: "", flag: true },
        { date: "2026-11-20", time: "8:30 AM", by: "Rose C.", check: "New comments", text: "First review comments in. Missing truss letter. Requested from the supplier.", inspection: "", direction: "", flag: true }
      ] },
    { id: "pm3", projectId: "pr2", address: "77 Brightleaf Ct", jurisdiction: "Durham", type: "Right of Way", number: "ROW-26-2207", portal: "Durham ROW request form", status: "Issued", durham: true,
      notes: [ { date: "2026-12-22", time: "7:20 AM", by: "Rose C.", check: "No change", text: "ROW request sent: working in the ROW, no inspection requested.", inspection: "", direction: "", flag: false, row: true } ] },
    { id: "pm7", projectId: "pr6", address: "915 Fernwood St", jurisdiction: "Durham", type: "Building", number: "RES-26-1044", portal: "Durham LDO portal", status: "In Review", durham: true,
      notes: [] },
    { id: "pm4", projectId: "pr3", address: "1209 Harlow Ave", jurisdiction: "Cary", type: "Change of Use", number: "CU-26-0412", portal: "Cary permit portal", status: "In Review", durham: false,
      notes: [ { date: "2026-12-10", time: "11:15 AM", by: "Rose C.", check: "New comments", text: "Zoning asked for an updated parking count. Client is sending the survey.", inspection: "", direction: "", flag: false } ] },
    { id: "pm5", projectId: "pr4", address: "52 Pine Hollow Ln", jurisdiction: "Chapel Hill", type: "Sewer Tap", number: "UT-26-0088", portal: "Utility service portal", status: "In Review", durham: false,
      notes: [ { date: "2026-11-20", time: "9:00 AM", by: "Rose C.", check: "No change", text: "Tap application submitted. Waiting on the fee invoice.", inspection: "", direction: "", flag: false } ] },
    { id: "pm6", projectId: "pr5", address: "600 Mill Creek Rd", jurisdiction: "Burlington", type: "Building", number: "BP-26-3310", portal: "Burlington permit portal", status: "Issued", durham: false,
      notes: [ { date: "2026-12-21", time: "8:45 AM", by: "Rose C.", check: "Approved", text: "Permit issued. Card posted on site.", inspection: "", direction: "", flag: false } ] }
  ]
};
