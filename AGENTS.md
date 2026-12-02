# Project notes

This folder is a reconstruction from the publicly accessible workshop presentation. The original Starter Kit link was unavailable and no source repository files were present when this project was created. Do not describe this project as a fix applied to the original legacy codebase.

## Stack and module map

- Node.js 22+ using built-in `node:http`; there are no runtime dependencies.
- `server.js` serves `public/` and routes `/api/*` to `routes/api.js`.
- `routes/api.js` validates requests and exposes the audit examples and invoice calculation API.
- `lib/invoice-engine.js` calculates line-level GST and the SAVE10 discount.
- `lib/demo-orders.js` contains only ticket facts confirmed by the workshop presentation.
- `public/index.html` is the browser UI.
- `docs/architecture.svg` diagrams this reconstructed app.

## Commands

- `npm start` runs the local app at `http://localhost:3000`.
- `npm test` runs the built-in `node:test` suite.

## Rules

- Write tests before changing invoice behavior.
- Keep changes within the module involved in the issue.
- Tests use in-memory data and never touch `data/db.json`.
- Add no dependencies.
- Treat workshop-example facts as confirmed and clearly label any design assumptions.
