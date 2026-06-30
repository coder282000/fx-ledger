import { useState, useEffect, useMemo, useRef } from "react";

const PAIRS = [
  { sym: "EUR/USD", base: 1.0842, pip: 0.0001 },
  { sym: "GBP/USD", base: 1.2671, pip: 0.0001 },
  { sym: "USD/JPY", base: 156.32, pip: 0.01 },
  { sym: "USD/CHF", base: 0.8967, pip: 0.0001 },
  { sym: "AUD/USD", base: 0.6614, pip: 0.0001 },
  { sym: "USD/CAD", base: 1.3722, pip: 0.0001 },
  { sym: "NZD/USD", base: 0.6048, pip: 0.0001 },
  { sym: "EUR/GBP", base: 0.8555, pip: 0.0001 },
];

const NEWS_SEED = [
  {
    tag: "Central Banks",
    headline: "Fed holds rates, signals data-dependent path for H2",
    blurb:
      "Policymakers kept the benchmark rate unchanged, reiterating that future moves hinge on inflation and labor data rather than a preset schedule.",
    time: "2h ago",
  },
  {
    tag: "EUR",
    headline: "ECB officials split on pace of further easing",
    blurb:
      "Comments from two governing council members this week highlighted diverging views on how quickly to continue cutting, keeping EUR crosses choppy.",
    time: "4h ago",
  },
  {
    tag: "GBP",
    headline: "UK inflation print comes in above forecast",
    blurb:
      "A hotter-than-expected reading trimmed bets on near-term BoE cuts and gave sterling a brief lift against the dollar.",
    time: "6h ago",
  },
  {
    tag: "JPY",
    headline: "Yen hovers near intervention zone as carry trades persist",
    blurb:
      "Traders are watching for verbal or actual intervention from Japanese authorities as the pair lingers at levels last seen in the mid-1990s.",
    time: "9h ago",
  },
  {
    tag: "Risk",
    headline: "Commodity currencies firm on improved risk appetite",
    blurb:
      "AUD and NZD extended gains as equity markets rallied and demand for higher-yielding, growth-linked currencies picked up.",
    time: "11h ago",
  },
];

function seedRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function useTicker(pairs) {
  const [prices, setPrices] = useState(() =>
    Object.fromEntries(pairs.map((p) => [p.sym, { price: p.base, dir: 0, prev: p.base }]))
  );
  const rand = useRef(seedRandom(42));

  useEffect(() => {
    const id = setInterval(() => {
      setPrices((prev) => {
        const next = { ...prev };
        pairs.forEach((p) => {
          const cur = next[p.sym];
          const wiggle = (rand.current() - 0.5) * p.pip * 8;
          const newPrice = +(cur.price + wiggle).toFixed(p.sym.includes("JPY") ? 2 : 4);
          next[p.sym] = {
            price: newPrice,
            prev: cur.price,
            dir: newPrice > cur.price ? 1 : newPrice < cur.price ? -1 : 0,
          };
        });
        return next;
      });
    }, 1800);
    return () => clearInterval(id);
  }, [pairs]);

  return prices;
}

function Badge({ children, tone = "neutral" }) {
  const tones = {
    neutral: { bg: "#1f2a24", fg: "#9fb3a8" },
    buy: { bg: "#173524", fg: "#5fd998" },
    sell: { bg: "#3a1d1d", fg: "#f08585" },
    accent: { bg: "#2c2310", fg: "#e3a93f" },
  };
  const t = tones[tone];
  return (
    <span
      style={{
        background: t.bg,
        color: t.fg,
        fontSize: 11,
        fontFamily: "var(--mono)",
        letterSpacing: "0.03em",
        textTransform: "uppercase",
        padding: "3px 8px",
        borderRadius: 4,
      }}
    >
      {children}
    </span>
  );
}

function NavTab({ id, active, onClick, children }) {
  return (
    <button
      onClick={() => onClick(id)}
      style={{
        background: "transparent",
        border: "none",
        borderBottom: active ? "2px solid #e3a93f" : "2px solid transparent",
        color: active ? "#f1ede2" : "#7c8a82",
        fontFamily: "var(--body)",
        fontWeight: 600,
        fontSize: 13.5,
        padding: "14px 4px",
        cursor: "pointer",
        letterSpacing: "0.01em",
      }}
    >
      {children}
    </button>
  );
}

function MarketsView({ prices }) {
  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: 18,
        }}
      >
        <div>
          <div style={{ fontFamily: "var(--display)", fontSize: 20, color: "#f1ede2" }}>
            Live market board
          </div>
          <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "#7c8a82", marginTop: 2 }}>
            simulated feed — refreshes every ~2s
          </div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 12 }}>
        {PAIRS.map((p) => {
          const data = prices[p.sym];
          const decimals = p.sym.includes("JPY") ? 2 : 4;
          const change = data.price - p.base;
          const pct = (change / p.base) * 100;
          const up = change >= 0;
          return (
            <div
              key={p.sym}
              style={{
                background: "#161f1a",
                border: "1px solid #283129",
                borderRadius: 10,
                padding: "14px 16px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: "var(--body)", fontWeight: 600, fontSize: 13.5, color: "#f1ede2" }}>
                  {p.sym}
                </span>
                <span style={{ fontSize: 11, fontFamily: "var(--mono)", color: up ? "#5fd998" : "#f08585" }}>
                  {up ? "▲" : "▼"} {Math.abs(pct).toFixed(2)}%
                </span>
              </div>
              <div
                style={{
                  fontFamily: "var(--mono)",
                  fontSize: 24,
                  fontWeight: 500,
                  color: data.dir === 1 ? "#5fd998" : data.dir === -1 ? "#f08585" : "#f1ede2",
                  marginTop: 8,
                  transition: "color 0.4s ease",
                }}
              >
                {data.price.toFixed(decimals)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TradeLog({ trades, setTrades, prices }) {
  const [form, setForm] = useState({
    pair: "EUR/USD",
    side: "Buy",
    entry: "",
    exit: "",
    size: "1",
    notes: "",
  });

  const addTrade = () => {
    if (!form.entry) return;
    const entryNum = parseFloat(form.entry);
    const exitNum = form.exit ? parseFloat(form.exit) : null;
    const pairMeta = PAIRS.find((p) => p.sym === form.pair);
    let pnlPips = null;
    if (exitNum !== null) {
      const diff = form.side === "Buy" ? exitNum - entryNum : entryNum - exitNum;
      pnlPips = diff / pairMeta.pip;
    }
    setTrades([
      {
        id: Date.now(),
        ...form,
        entry: entryNum,
        exit: exitNum,
        pnlPips,
        date: new Date().toLocaleDateString([], { month: "short", day: "numeric" }),
      },
      ...trades,
    ]);
    setForm({ ...form, entry: "", exit: "", notes: "" });
  };

  const closedTrades = trades.filter((t) => t.pnlPips !== null);
  const totalPips = closedTrades.reduce((sum, t) => sum + t.pnlPips, 0);
  const winRate = closedTrades.length
    ? (closedTrades.filter((t) => t.pnlPips > 0).length / closedTrades.length) * 100
    : 0;

  const inputStyle = {
    background: "#0f1612",
    border: "1px solid #283129",
    borderRadius: 6,
    color: "#f1ede2",
    fontFamily: "var(--body)",
    fontSize: 13,
    padding: "8px 10px",
    width: "100%",
  };

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 22 }}>
        <Stat label="Closed trades" value={closedTrades.length} />
        <Stat
          label="Net pips"
          value={(totalPips >= 0 ? "+" : "") + totalPips.toFixed(1)}
          tone={totalPips >= 0 ? "buy" : "sell"}
        />
        <Stat label="Win rate" value={winRate.toFixed(0) + "%"} />
      </div>

      <div style={{ background: "#161f1a", border: "1px solid #283129", borderRadius: 10, padding: 18, marginBottom: 22 }}>
        <div style={{ fontFamily: "var(--display)", fontSize: 16, color: "#f1ede2", marginBottom: 14 }}>
          Log a trade
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr", gap: 10, marginBottom: 10 }}>
          <select style={inputStyle} value={form.pair} onChange={(e) => setForm({ ...form, pair: e.target.value })}>
            {PAIRS.map((p) => (
              <option key={p.sym} value={p.sym}>
                {p.sym}
              </option>
            ))}
          </select>
          <select style={inputStyle} value={form.side} onChange={(e) => setForm({ ...form, side: e.target.value })}>
            <option>Buy</option>
            <option>Sell</option>
          </select>
          <input
            style={inputStyle}
            placeholder="Entry price"
            value={form.entry}
            onChange={(e) => setForm({ ...form, entry: e.target.value })}
          />
          <input
            style={inputStyle}
            placeholder="Exit price (optional)"
            value={form.exit}
            onChange={(e) => setForm({ ...form, exit: e.target.value })}
          />
          <input
            style={inputStyle}
            placeholder="Lot size"
            value={form.size}
            onChange={(e) => setForm({ ...form, size: e.target.value })}
          />
        </div>
        <input
          style={{ ...inputStyle, marginBottom: 12 }}
          placeholder="Notes — setup, reasoning, what you'd do differently"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
        <button
          onClick={addTrade}
          style={{
            background: "#e3a93f",
            color: "#1c1408",
            border: "none",
            borderRadius: 6,
            fontWeight: 700,
            fontSize: 13,
            padding: "9px 18px",
            cursor: "pointer",
          }}
        >
          Add trade
        </button>
      </div>

      <div style={{ fontFamily: "var(--display)", fontSize: 16, color: "#f1ede2", marginBottom: 12 }}>
        History
      </div>
      {trades.length === 0 && (
        <div style={{ color: "#7c8a82", fontSize: 13, fontStyle: "italic" }}>No trades logged yet.</div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {trades.map((t) => (
          <div
            key={t.id}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: "#161f1a",
              border: "1px solid #283129",
              borderRadius: 8,
              padding: "10px 16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Badge tone={t.side === "Buy" ? "buy" : "sell"}>{t.side}</Badge>
              <span style={{ fontFamily: "var(--mono)", fontSize: 13, color: "#f1ede2" }}>{t.pair}</span>
              <span style={{ fontFamily: "var(--mono)", fontSize: 12, color: "#7c8a82" }}>
                {t.entry}
                {t.exit ? ` → ${t.exit}` : ""} · {t.size} lot
              </span>
              {t.notes && (
                <span style={{ fontSize: 12, color: "#9fb3a8", maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {t.notes}
                </span>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              {t.pnlPips !== null && (
                <span
                  style={{
                    fontFamily: "var(--mono)",
                    fontSize: 13,
                    fontWeight: 600,
                    color: t.pnlPips >= 0 ? "#5fd998" : "#f08585",
                  }}
                >
                  {t.pnlPips >= 0 ? "+" : ""}
                  {t.pnlPips.toFixed(1)} pips
                </span>
              )}
              <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "#566058" }}>{t.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value, tone }) {
  const color = tone === "buy" ? "#5fd998" : tone === "sell" ? "#f08585" : "#f1ede2";
  return (
    <div style={{ background: "#161f1a", border: "1px solid #283129", borderRadius: 10, padding: "14px 16px" }}>
      <div style={{ fontFamily: "var(--mono)", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", color: "#7c8a82" }}>
        {label}
      </div>
      <div style={{ fontFamily: "var(--display)", fontSize: 24, fontWeight: 600, color, marginTop: 4 }}>
        {value}
      </div>
    </div>
  );
}

function Calculator() {
  const [pair, setPair] = useState("EUR/USD");
  const [accountCurrency, setAccountCurrency] = useState("USD");
  const [balance, setBalance] = useState("10000");
  const [riskPct, setRiskPct] = useState("1");
  const [stopPips, setStopPips] = useState("20");
  const [lotSize, setLotSize] = useState("1");

  const pairMeta = PAIRS.find((p) => p.sym === pair);

  const calc = useMemo(() => {
    const bal = parseFloat(balance) || 0;
    const risk = parseFloat(riskPct) || 0;
    const stop = parseFloat(stopPips) || 0;
    const lots = parseFloat(lotSize) || 0;

    const riskAmount = (bal * risk) / 100;
    const isJpyQuote = pair.includes("JPY");
    const quoteToAcctApprox = 1;
    const pipValuePerStandardLot = isJpyQuote ? 1000 * pairMeta.pip * quoteToAcctApprox * (100 / pairMeta.base) : 10;
    const pipValueForLots = pipValuePerStandardLot * lots;
    const suggestedLots = stop > 0 ? riskAmount / (pipValuePerStandardLot * stop) : 0;
    const potentialLoss = pipValueForLots * stop;

    return {
      riskAmount,
      pipValuePerStandardLot,
      pipValueForLots,
      suggestedLots,
      potentialLoss,
    };
  }, [balance, riskPct, stopPips, lotSize, pair]);

  const inputStyle = {
    background: "#0f1612",
    border: "1px solid #283129",
    borderRadius: 6,
    color: "#f1ede2",
    fontFamily: "var(--mono)",
    fontSize: 13,
    padding: "9px 10px",
    width: "100%",
  };
  const label = { fontSize: 11, fontFamily: "var(--mono)", color: "#7c8a82", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 5, display: "block" };

  return (
    <div>
      <div style={{ fontFamily: "var(--display)", fontSize: 20, color: "#f1ede2", marginBottom: 4 }}>
        Position size & pip value calculator
      </div>
      <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "#7c8a82", marginBottom: 20 }}>
        approximate, USD-denominated account — wire in live cross rates for full accuracy
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={label}>Currency pair</label>
            <select style={inputStyle} value={pair} onChange={(e) => setPair(e.target.value)}>
              {PAIRS.map((p) => (
                <option key={p.sym} value={p.sym}>
                  {p.sym}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={label}>Account balance ({accountCurrency})</label>
            <input style={inputStyle} value={balance} onChange={(e) => setBalance(e.target.value)} />
          </div>
          <div>
            <label style={label}>Risk per trade (%)</label>
            <input style={inputStyle} value={riskPct} onChange={(e) => setRiskPct(e.target.value)} />
          </div>
          <div>
            <label style={label}>Stop loss (pips)</label>
            <input style={inputStyle} value={stopPips} onChange={(e) => setStopPips(e.target.value)} />
          </div>
          <div>
            <label style={label}>Position size (lots, for pip-value lookup)</label>
            <input style={inputStyle} value={lotSize} onChange={(e) => setLotSize(e.target.value)} />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <ResultRow label="Risk amount" value={`$${calc.riskAmount.toFixed(2)}`} />
          <ResultRow label="Pip value (1.0 standard lot)" value={`$${calc.pipValuePerStandardLot.toFixed(2)}`} />
          <ResultRow label={`Pip value (${lotSize || 0} lots)`} value={`$${calc.pipValueForLots.toFixed(2)}`} />
          <ResultRow
            label="Suggested position size"
            value={`${calc.suggestedLots.toFixed(2)} lots`}
            highlight
          />
          <ResultRow label="Potential loss at stop" value={`$${calc.potentialLoss.toFixed(2)}`} tone="sell" />
        </div>
      </div>
    </div>
  );
}

function ResultRow({ label, value, highlight, tone }) {
  const color = tone === "sell" ? "#f08585" : highlight ? "#e3a93f" : "#f1ede2";
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: highlight ? "#241c0c" : "#161f1a",
        border: `1px solid ${highlight ? "#3d2f10" : "#283129"}`,
        borderRadius: 8,
        padding: "12px 16px",
      }}
    >
      <span style={{ fontSize: 12.5, color: "#9fb3a8" }}>{label}</span>
      <span style={{ fontFamily: "var(--mono)", fontSize: 16, fontWeight: 600, color }}>{value}</span>
    </div>
  );
}

function NewsView() {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 18 }}>
        <div style={{ fontFamily: "var(--display)", fontSize: 20, color: "#f1ede2" }}>Market news</div>
        <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "#7c8a82" }}>curated sample feed</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {NEWS_SEED.map((n, i) => (
          <div key={i} style={{ background: "#161f1a", border: "1px solid #283129", borderRadius: 10, padding: "16px 18px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <Badge tone="accent">{n.tag}</Badge>
              <span style={{ fontFamily: "var(--mono)", fontSize: 11, color: "#566058" }}>{n.time}</span>
            </div>
            <div style={{ fontFamily: "var(--body)", fontWeight: 600, fontSize: 14.5, color: "#f1ede2", marginBottom: 6 }}>
              {n.headline}
            </div>
            <div style={{ fontSize: 13, color: "#9fb3a8", lineHeight: 1.5 }}>{n.blurb}</div>
          </div>
        ))}
      </div>
      <div
        style={{
          marginTop: 18,
          fontSize: 12,
          color: "#566058",
          fontFamily: "var(--mono)",
          border: "1px dashed #283129",
          borderRadius: 8,
          padding: "12px 16px",
        }}
      >
        This is static sample content. To go live, swap in a real source — e.g. a forex news RSS feed
        or an API such as Forex Factory, Trading Economics, or NewsAPI — fetched server-side and rendered here.
      </div>
    </div>
  );
}

export default function ForexDesk() {
  const [tab, setTab] = useState("markets");
  const [trades, setTrades] = useState([]);
  const prices = useTicker(PAIRS);

  return (
    <div
      style={{
        fontFamily: "var(--body)",
        background: "#0c1310",
        minHeight: "100vh",
        color: "#f1ede2",
        padding: "32px 28px 60px",
      }}
    >
      <style>{`
        :root {
          --display: 'Fraunces', Georgia, serif;
          --body: 'Inter', -apple-system, sans-serif;
          --mono: 'IBM Plex Mono', monospace;
        }
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
        select, input { outline: none; }
        select:focus, input:focus, button:focus { outline: 2px solid #e3a93f; outline-offset: 2px; }
      `}</style>

      <div style={{ maxWidth: 1040, margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
          <div style={{ fontFamily: "var(--display)", fontWeight: 600, fontSize: 26, letterSpacing: "-0.01em" }}>
            Ledger FX
          </div>
          <div style={{ fontFamily: "var(--mono)", fontSize: 11, color: "#566058" }}>
            demo desk · in-memory session
          </div>
        </header>

        <nav style={{ display: "flex", gap: 22, borderBottom: "1px solid #283129", marginBottom: 26 }}>
          <NavTab id="markets" active={tab === "markets"} onClick={setTab}>
            Markets
          </NavTab>
          <NavTab id="log" active={tab === "log"} onClick={setTab}>
            Trade log
          </NavTab>
          <NavTab id="calc" active={tab === "calc"} onClick={setTab}>
            Calculator
          </NavTab>
          <NavTab id="news" active={tab === "news"} onClick={setTab}>
            News
          </NavTab>
        </nav>

        {tab === "markets" && <MarketsView prices={prices} />}
        {tab === "log" && <TradeLog trades={trades} setTrades={setTrades} prices={prices} />}
        {tab === "calc" && <Calculator />}
        {tab === "news" && <NewsView />}
      </div>
    </div>
  );
}
