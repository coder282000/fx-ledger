Ledger FX — Forex Trade Log, Markets & Calculator

A React dashboard for forex traders: log trades, watch a simulated live market board, size positions with a risk calculator, and read curated market news — built as a portfolio piece demonstrating product thinking around a real trading workflow.

Features


Markets — a live-feeling board for 8 major currency pairs, with prices ticking on a deterministic pseudo-random walk every ~2 seconds.
Trade log — log buy/sell trades with entry price, exit price, lot size, and notes. Pip P&L is calculated automatically, with running stats for net pips, win rate, and closed trade count.
Calculator — position sizing based on account balance, risk percentage, and stop-loss distance in pips. Outputs pip value, suggested lot size, and potential loss at stop.
News — a curated sample feed of market headlines, with a clear placeholder note on wiring in a live source.


Tech

React (functional components, hooks only — useState, useEffect, useMemo, useRef). No external UI libraries; all styling is inline to keep the component dependency-free and easy to drop into any React setup.

Project status

This ships as a single component (ForexDesk.jsx) rather than a full scaffolded app, so you can drop it into whatever React setup you prefer. To run it standalone:

bashnpm create vite@latest ledger-fx -- --template react
cd ledger-fx
# replace src/App.jsx with ForexDesk.jsx, or import it into App.jsx
npm install
npm run dev

Known simplifications


No persistence. Trade log and prices reset on refresh — there's no backend or local storage wired up. This was a deliberate scope cut to keep the demo dependency-free; a production version would add Supabase/Firebase or a small REST API.
Simplified pip-value math. The calculator assumes a USD-quote account and doesn't pull live cross-rates, so pip values on non-USD-quoted pairs are approximate.
Static news feed. The news tab is sample content. A live version would pull from a real source (e.g. Forex Factory, Trading Economics, or NewsAPI) via a small backend proxy to handle API keys and CORS.
Simulated prices. The market board does not connect to a real data feed — it's a seeded random walk for demo purposes.


Roadmap


Wire a real market data feed (e.g. Alpha Vantage, Twelve Data, or a broker API) for live prices.
Add a backend for persistent trade history and multi-device sync.
Replace the simplified pip-value formula with one driven by live cross-rates.
Add equity-curve and drawdown charts from the trade log data.


License

MIT — feel free to fork and build on this for your own portfolio.
