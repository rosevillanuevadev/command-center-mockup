# Command Center Mockup

Initial mockup of changes to the Project Command Center, for review before anything is built in the live app.

View it: https://rosevillanuevadev.github.io/command-center-mockup/

All data is made up. Nothing here connects to Airtable or the live Command Center. Changes you make while clicking around stay in your own browser until you press "Reset demo".

## What it shows

1. **Deals & Proposals**
   - Deals (internal) and proposals (sent to clients) are kept separate. A deal never becomes a proposal; either one can become a project, so nothing is typed twice.
   - Every proposal version is kept.
   - A "Waiting for signature" list, oldest first, marks anything over 7 days for a follow-up.
   - Proposals sent by hand (for example in SignWell) can be logged in a minute.
   - When the contract is signed, the project is created from the proposal, Rose C is emailed that setup can start, and the signed PDF goes to the project folder.
2. **Project page**
   - Contract and change orders: the original contract, numbered change orders, and a running total of signed changes.
   - Project Team stays as it is today.
   - New Subcontractors section: the company picked for each trade, and the bids for each trade.
   - The project's own contacts, and its permits with their latest notes.
3. **Daily Permit & Inspection Check-In**
   - Each permit opens on its latest note, whatever day it was written.
   - A "Recently updated" list to jump to any permit.
   - A large notes box, the less used fields folded under "More fields", and a dated note history.
   - Portal logins are not shown on the page.
   - An "Add a permit" button and form (Dec 30). Today a permit added on a project saves to Airtable and never reaches the check-in, which reads its own list in Zite. Here a new permit is entered once and shows on both the check-in and its project page.

Faded tiles and sections marked "Same as today" are not part of this mockup.

## Version 2

View it: https://rosevillanuevadev.github.io/command-center-mockup/v2/

The same workflow changes as version 1, with layout improvements so less has to be remembered or clicked. It doesn't include the Dec 28 deals and proposals change; Camille picked version 1, which shows it:

- **Main page:** a search box for projects, people, permits and proposals; where everything stands, from deals to active projects; a "Needs attention" list of everything waiting on someone (signatures, follow-ups, bids ready for Camille's pick, old permit notes, what is coming up); and every project at a glance.
- **Deals & Proposals:** one page in stage order, with the next step on each row.
- **Project page:** an at-a-glance row at the top, quick links to each section, the trade contractors inside Team, bids folded away once a pick is made, and tap-to-call phone numbers.
- **Permit check-in:** one short row per permit showing its latest note, grouped by city so each portal is checked once, oldest note first. Open a permit to add today's update, then "Save and open next".

"Show what changed" marks each change as part of the workflow (also in version 1) or new in version 2.

## Open questions marked in the mockup

- One document or two: a proposal first, then a separate contract.
- Whether Camille signs proposals too.
- Who signs change orders.

## Files

- `index.html`: the page
- `styles.css`: colors and fonts matching the live Command Center
- `data.js`: demo data
- `app.js`: screens and clicks
- `v2/`: version 2, with its own copy of each file
