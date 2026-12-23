# Command Center Mockup

Initial mockup of changes to the Project Command Center, for review before anything is built in the live app.

View it: https://rosevillanuevadev.github.io/command-center-mockup/

All data is made up. Nothing here connects to Airtable or the live Command Center. Changes you make while clicking around stay in your own browser until you press "Reset demo".

## What it shows

1. **Deals & Proposals**
   - A deal turns into a proposal, so nothing is typed twice.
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

Faded tiles and sections marked "Same as today" are not part of this mockup.

## Open questions marked in the mockup

- One document or two: a proposal first, then a separate contract.
- Whether Camille signs proposals too.
- Who signs change orders.

## Files

- `index.html`: the page
- `styles.css`: colors and fonts matching the live Command Center
- `data.js`: demo data
- `app.js`: screens and clicks
