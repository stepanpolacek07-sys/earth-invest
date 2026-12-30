"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Award,
  BarChart3,
  Download,
  Flame,
  Layers,
  Lock,
  Plus,
  Radio,
  RefreshCw,
  Scissors,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Unlock,
  Volume2,
  VolumeX,
  Wallet,
} from "lucide-react";

const DEFAULT_FX_RATES: Record<string, number> = {
  CZK: 1,
  USD: 23.85,
  EUR: 25.25,
  GBP: 30.15,
  GBX: 0.3015,
};

const PRESET_ASSETS = [
  { ticker: "KO", name: "The Coca-Cola Company", assetType: "stock", layer: "canopy", role: "core", currency: "USD", priceNative: 63.2, targetWeightPct: 8, plainNote: "Globální výrobce nápojů se stabilní dividendou přes 60 let." },
  { ticker: "SXR8", name: "iShares Core S&P 500 UCITS ETF", assetType: "etf", layer: "roots", role: "core", currency: "EUR", priceNative: 575.2, targetWeightPct: 40, plainNote: "500 největších amerických firem v jednom ETF — hlavní pilíř portfolia." },
  { ticker: "VWCE", name: "Vanguard FTSE All-World UCITS ETF", assetType: "etf", layer: "roots", role: "core", currency: "EUR", priceNative: 132.4, targetWeightPct: 20, plainNote: "Celosvětový akciový index (USA, Evropa i rozvíjející se trhy)." },
  { ticker: "EUNL", name: "iShares Core MSCI World UCITS ETF", assetType: "etf", layer: "roots", role: "core", currency: "EUR", priceNative: 106.8, targetWeightPct: 15, plainNote: "Akcie vyspělých světových ekonomik v jednom fondu." },
  { ticker: "QDVE", name: "iShares S&P 500 Info Tech ETF", assetType: "etf", layer: "canopy", role: "satellite", currency: "EUR", priceNative: 31.5, targetWeightPct: 8, plainNote: "Technologický sektor indexu S&P 500 (Apple, Nvidia, Microsoft)." },
  { ticker: "AAPL", name: "Apple Inc.", assetType: "stock", layer: "canopy", role: "core", currency: "USD", priceNative: 229.3, targetWeightPct: 8, plainNote: "Silný ekosystém zařízení a digitálních služeb." },
  { ticker: "MSFT", name: "Microsoft Corporation", assetType: "stock", layer: "canopy", role: "core", currency: "USD", priceNative: 428.5, targetWeightPct: 8, plainNote: "Cloud Azure, kancelářský software a podniková AI." },
  { ticker: "NVDA", name: "Nvidia Corporation", assetType: "stock", layer: "canopy", role: "core", currency: "USD", priceNative: 137.0, targetWeightPct: 8, plainNote: "Klíčový dodavatel čipů pro datová centra a umělou inteligenci." },
];

const INITIAL_HOLDINGS = [
  { id: "sxr8", ticker: "SXR8", name: "iShares Core S&P 500 UCITS ETF", assetType: "etf", layer: "roots", role: "core", currency: "EUR", quantity: 0.35, avgPriceNative: 512.0, currentPriceNative: 575.2, targetWeightPct: 40, plainNote: "500 největších amerických firem v jednom ETF — hlavní motor portfolia." },
  { id: "vwce", ticker: "VWCE", name: "Vanguard FTSE All-World UCITS ETF", assetType: "etf", layer: "roots", role: "core", currency: "EUR", quantity: 0.85, avgPriceNative: 118.5, currentPriceNative: 132.4, targetWeightPct: 20, plainNote: "Globální diverzifikace napříč vyspělými i rozvíjejícími se trhy." },
  { id: "ko", ticker: "KO", name: "The Coca-Cola Company", assetType: "stock", layer: "canopy", role: "core", currency: "USD", quantity: 2.0, avgPriceNative: 59.8, currentPriceNative: 63.2, targetWeightPct: 10, plainNote: "Defenzivní dividendový titul se stabilním cash-flow." },
  { id: "nvda", ticker: "NVDA", name: "Nvidia Corporation", assetType: "stock", layer: "canopy", role: "core", currency: "USD", quantity: 0.65, avgPriceNative: 148.0, currentPriceNative: 137.0, targetWeightPct: 10, plainNote: "Lídr v AI čipech — dynamická růstová složka." },
  { id: "aapl", ticker: "AAPL", name: "Apple Inc.", assetType: "stock", layer: "canopy", role: "core", currency: "USD", quantity: 0.3, avgPriceNative: 192.0, currentPriceNative: 229.3, targetWeightPct: 10, plainNote: "Silná značka a vysoká marže ze služeb." },
  { id: "ssln", ticker: "SSLN", name: "iShares Physical Silver ETC", assetType: "commodity", layer: "bedrock", role: "satellite", currency: "GBX", quantity: 1.2, avgPriceNative: 3450.0, currentPriceNative: 2987.0, targetWeightPct: 10, plainNote: "Fyzické stříbro jako pojistka proti inflaci." },
];

const INITIAL_SAMPLE_TRADES = [
  { id: "tr-1", ticker: "NVDA", name: "Nvidia (Swing Breakout)", direction: "LONG", currency: "USD", quantity: 1.4, entryPrice: 132.0, stopLoss: 127.5, takeProfit: 142.5, exitPrice: 141.8, riskPct: 1.5, rrr: 2.33, status: "CLOSED", openedAt: "2026-11-04", closedAt: "2026-11-11", pnlCzk: 327, aiNote: "Průraz nad 20D klouzavý průměr při zvýšeném objemu." },
  { id: "tr-2", ticker: "BTC", name: "Bitcoin (Momentum Pullback)", direction: "LONG", currency: "USD", quantity: 0.0045, entryPrice: 91200, stopLoss: 88900, takeProfit: 96500, exitPrice: 95800, riskPct: 1.8, rrr: 2.3, status: "CLOSED", openedAt: "2026-11-16", closedAt: "2026-11-22", pnlCzk: 494, aiNote: "Odraz od klíčového supportu, silná poptávka na spotu." },
  { id: "tr-3", ticker: "TSLA", name: "Tesla (Earnings Gap)", direction: "LONG", currency: "USD", quantity: 0.85, entryPrice: 342.0, stopLoss: 334.0, takeProfit: 360.0, exitPrice: 334.0, riskPct: 1.5, rrr: 2.25, status: "CLOSED", openedAt: "2026-11-27", closedAt: "2026-12-01", pnlCzk: -162, aiNote: "Zasažen Stop-Loss bez posouvání — dodrženo max. 1,5 % riziko." },
  { id: "tr-4", ticker: "AMZN", name: "Amazon (AWS Trend)", direction: "LONG", currency: "USD", quantity: 1.25, entryPrice: 205.0, stopLoss: 199.5, takeProfit: 218.0, exitPrice: 216.5, riskPct: 1.5, rrr: 2.36, status: "CLOSED", openedAt: "2026-12-08", closedAt: "2026-12-19", pnlCzk: 343, aiNote: "Čistý rostoucí kanál, výstup těsně pod rezistencí." },
  { id: "tr-5", ticker: "AMD", name: "AMD (Support Bounce)", direction: "LONG", currency: "USD", quantity: 1.6, entryPrice: 138.5, stopLoss: 134.0, takeProfit: 149.0, riskPct: 1.5, rrr: 2.33, status: "OPEN", isBreakEven: false, openedAt: "2026-12-23", pnlCzk: 0, aiNote: "Čeká na potvrzení průrazu 142 USD. SL pod lokálním minimem." },
];

const SP500_TOP_WEIGHTS: Record<string, { company: string; weight: number }> = {
  NVDA: { company: "Nvidia", weight: 0.068 },
  AAPL: { company: "Apple", weight: 0.071 },
  MSFT: { company: "Microsoft", weight: 0.065 },
  AMZN: { company: "Amazon", weight: 0.038 },
  GOOGL: { company: "Alphabet", weight: 0.039 },
  META: { company: "Meta Platforms", weight: 0.026 },
};

const STORAGE_KEYS = {
  HOLDINGS: "earth_invest_holdings_v2",
  CASH_RESERVE: "earth_invest_cash_reserve_v2",
  TRADES: "earth_invest_trades_v2",
  TRADING_DEPOSIT: "earth_invest_trading_deposit_v2",
  BROKER_CFG: "earth_invest_broker_cfg_v2",
  DEMO_DATA: "earth_invest_demo_data_v1",
};

type LiveQuote = { price: number; currency: string; timestamp: number | null };
type BrokerSnapshot = {
  environment: "demo" | "live";
  fetchedAt: string;
  account: unknown;
  portfolio: unknown;
  orders: unknown;
};

function enrichHolding(h: any, fxRates: Record<string, number>, quote?: LiveQuote) {
  const currentPriceNative = quote?.price ?? h.currentPriceNative;
  const currency = quote?.currency ?? h.currency;
  const rate = fxRates[currency] ?? (currency === "CZK" ? 1 : 23.85);
  const valueCzk = Number((h.quantity * currentPriceNative * rate).toFixed(2));
  const investedCzk = Number((h.quantity * h.avgPriceNative * (fxRates[h.currency] ?? 23.85)).toFixed(2));
  const pnlCzk = Number((valueCzk - investedCzk).toFixed(2));
  return { ...h, currency, currentPriceNative, priceTimestamp: quote?.timestamp ?? null, valueCzk, investedCzk, pnlCzk };
}

function tradePnlAtPrice(trade: any, price: number, currency: string, fxRates: Record<string, number>) {
  const directionSign = trade.direction === "LONG" ? 1 : -1;
  const fx = fxRates[currency] ?? (currency === "CZK" ? 1 : 23.85);
  return Math.round((price - trade.entryPrice) * trade.quantity * directionSign * fx);
}

function calculateAllocationSplit(investValueCzk: number, tradingEquityCzk: number, targetInvestPct = 65) {
  const totalCapitalCzk = Math.max(0, investValueCzk + tradingEquityCzk);
  const targetTradingPct = 100 - targetInvestPct;
  if (totalCapitalCzk === 0) {
    return { totalCapitalCzk: 0, actualInvestPct: targetInvestPct, actualTradingPct: targetTradingPct, rebalanceDeltaTradingCzk: 0, needsRebalance: false };
  }
  const actualInvestPct = (investValueCzk / totalCapitalCzk) * 100;
  const actualTradingPct = (tradingEquityCzk / totalCapitalCzk) * 100;
  const targetTradingCzk = totalCapitalCzk * (targetTradingPct / 100);
  const rebalanceDeltaTradingCzk = targetTradingCzk - tradingEquityCzk;
  return {
    totalCapitalCzk: Number(totalCapitalCzk.toFixed(2)),
    actualInvestPct: Number(actualInvestPct.toFixed(1)),
    actualTradingPct: Number(actualTradingPct.toFixed(1)),
    rebalanceDeltaTradingCzk: Number(rebalanceDeltaTradingCzk.toFixed(0)),
    needsRebalance: Math.abs(actualInvestPct - targetInvestPct) >= 3,
  };
}

function calculatePositionPlan({ direction, currency, entryPrice, stopLossPrice, takeProfitPrice, riskPct, sizingMode = "risk", targetAmountCzk = 500, tradingAccountCzk, fxRates }: any) {
  const invalid = (msg: string) => ({
    isValid: false, validationError: msg, recommendedUnits: 0, positionValueCzk: 0, accountAllocationPct: 0, estimatedFeeCzk: 0, maxRiskCzk: 0, effectiveRiskPct: 0, potentialLossCzk: 0, potentialProfitCzk: 0, rrr: 0, minWinRateNeededPct: 100, rrrVerdict: "danger", rrrMessage: msg,
  });
  if (tradingAccountCzk <= 0) return invalid("Tradingový účet (35 %) má nulový zůstatek.");
  if (entryPrice <= 0 || stopLossPrice <= 0) return invalid("Zadej kladnou cenu vstupu i Stop-Lossu.");
  if (!takeProfitPrice || takeProfitPrice <= 0) return invalid("Zadej cílovou cenu Take-Profit (TP), aby šlo spočítat RRR.");

  const riskPerUnitNative = direction === "LONG" ? entryPrice - stopLossPrice : stopLossPrice - entryPrice;
  if (riskPerUnitNative <= 0) {
    return invalid(direction === "LONG" ? "U LONG obchodu musí být Stop-Loss níže než vstupní cena." : "U SHORT obchodu musí být Stop-Loss výše než vstupní cena.");
  }

  const rewardPerUnitNative = direction === "LONG" ? takeProfitPrice - entryPrice : entryPrice - takeProfitPrice;
  if (takeProfitPrice > 0 && rewardPerUnitNative <= 0) {
    return invalid(direction === "LONG" ? "Take-Profit musí být nad vstupní cenou." : "Take-Profit musí být pod vstupní cenou.");
  }

  const fxToCzk = fxRates[currency] ?? (currency === "CZK" ? 1 : 23.85);
  const clampedRiskPct = Math.max(0.1, Math.min(10, riskPct));
  const maxRiskCzk = tradingAccountCzk * (clampedRiskPct / 100);
  const riskPerUnitCzk = riskPerUnitNative * fxToCzk;

  const recommendedUnits = sizingMode === "amount"
    ? Number((Math.max(50, Number(targetAmountCzk) || 0) / (entryPrice * fxToCzk)).toFixed(6))
    : Number((maxRiskCzk / riskPerUnitCzk).toFixed(6));

  const positionValueCzk = recommendedUnits * entryPrice * fxToCzk;
  const accountAllocationPct = (positionValueCzk / tradingAccountCzk) * 100;
  const estimatedFeeCzk = Number((positionValueCzk * 0.002).toFixed(1));
  const potentialLossCzk = recommendedUnits * riskPerUnitCzk;
  const effectiveRiskPct = Number(((potentialLossCzk / tradingAccountCzk) * 100).toFixed(2));
  const potentialProfitCzk = rewardPerUnitNative > 0 ? recommendedUnits * rewardPerUnitNative * fxToCzk : 0;
  const rrr = rewardPerUnitNative > 0 ? Number((rewardPerUnitNative / riskPerUnitNative).toFixed(2)) : 0;
  const minWinRateNeededPct = rrr > 0 ? Math.ceil((1 / (1 + rrr)) * 100) : 100;

  let rrrVerdict = "good";
  let rrrMessage = `Výborné RRR 1 : ${rrr.toFixed(2)} — pro dlouhodobý zisk ti stačí úspěšnost nad ${minWinRateNeededPct} %.`;
  if (rrr < 1.3) {
    rrrVerdict = "danger";
    rrrMessage = `Nevýhodné RRR 1 : ${rrr.toFixed(2)} — riskuješ skoro stejně nebo víc, než můžeš vydělat.`;
  } else if (rrr < 2.0) {
    rrrVerdict = "warning";
    rrrMessage = `Průměrné RRR 1 : ${rrr.toFixed(2)} — pro zisk potřebuješ Win Rate alespoň ${minWinRateNeededPct} %.`;
  }
  if (effectiveRiskPct > 3) {
    rrrVerdict = "danger";
    rrrMessage = `Pozor: tato pozice riskuje ${effectiveRiskPct} % trading účtu (doporučeno max. 1–2 %).`;
  }

  return {
    isValid: true, recommendedUnits, positionValueCzk: Number(positionValueCzk.toFixed(2)), accountAllocationPct: Number(accountAllocationPct.toFixed(1)), estimatedFeeCzk, maxRiskCzk: Number(maxRiskCzk.toFixed(0)), effectiveRiskPct, potentialLossCzk: Number(potentialLossCzk.toFixed(0)), potentialProfitCzk: Number(potentialProfitCzk.toFixed(0)), rrr, minWinRateNeededPct, rrrVerdict, rrrMessage,
  };
}

function getTradeInitialRiskCzk(trade: any, fxRates: Record<string, number>) {
  if (trade.initialRiskCzk && trade.initialRiskCzk > 0) return trade.initialRiskCzk;
  const refSl = trade.initialStopLoss ?? trade.stopLoss;
  const diffNative = Math.abs(trade.entryPrice - refSl);
  const fxToCzk = fxRates[trade.currency] ?? (trade.currency === "CZK" ? 1 : 23.85);
  return Math.max(1, Number((diffNative * trade.quantity * fxToCzk).toFixed(1)));
}

function getTradeRMultiple(trade: any, pnlCzk: number, fxRates: Record<string, number>) {
  return Number((pnlCzk / getTradeInitialRiskCzk(trade, fxRates)).toFixed(2));
}

function calculateTradingKpis(trades: any[], baseTradingCapitalCzk: number, fxRates: Record<string, number>) {
  const closed = trades.filter((t) => t.status === "CLOSED").sort((a, b) => (a.closedAt ?? a.openedAt).localeCompare(b.closedAt ?? b.openedAt));
  const open = trades.filter((t) => t.status === "OPEN");
  const safeCapital = Math.max(1000, baseTradingCapitalCzk);

  if (closed.length === 0) {
    return { avgMonthlyPct: 0, avgQuarterlyPct: 0, winRatePct: 0, avgTradesPerWeek: open.length, realizedPnlCzk: 0, closedCount: 0, openCount: open.length, maxDrawdownPct: 0, maxDrawdownCzk: 0, profitFactor: 0, avgRMultiple: 0, lastCountedTradeLabel: "Zatím žádný uzavřený obchod", equityCurve: [{ label: "Start", equity: safeCapital }] };
  }

  const wins = closed.filter((t) => t.pnlCzk > 0).length;
  const winRatePct = Math.round((wins / closed.length) * 100);
  const realizedPnlCzk = closed.reduce((sum, t) => sum + t.pnlCzk, 0);
  const monthlyMap = new Map<string, number>();
  let runningEquity = safeCapital;
  const equityCurve = [{ label: "Start", equity: runningEquity }];

  for (const t of closed) {
    const monthKey = (t.closedAt ?? t.openedAt).slice(0, 7);
    monthlyMap.set(monthKey, (monthlyMap.get(monthKey) ?? 0) + t.pnlCzk);
    runningEquity += t.pnlCzk;
    equityCurve.push({ label: t.ticker, equity: Math.round(runningEquity) });
  }

  const activeMonths = Math.max(1, monthlyMap.size);
  const totalReturnPct = (realizedPnlCzk / safeCapital) * 100;
  const avgMonthlyPct = Number((totalReturnPct / activeMonths).toFixed(2));
  const avgQuarterlyPct = Number((avgMonthlyPct * 3).toFixed(2));

  let peakEquity = safeCapital;
  let maxDrawdownPct = 0;
  let maxDrawdownCzk = 0;
  for (const point of equityCurve) {
    if (point.equity > peakEquity) peakEquity = point.equity;
    const ddCzk = peakEquity - point.equity;
    const ddPct = peakEquity > 0 ? (ddCzk / peakEquity) * 100 : 0;
    if (ddPct > maxDrawdownPct) { maxDrawdownPct = ddPct; maxDrawdownCzk = ddCzk; }
  }

  const grossProfitCzk = closed.filter((t) => t.pnlCzk > 0).reduce((sum, t) => sum + t.pnlCzk, 0);
  const grossLossCzk = Math.abs(closed.filter((t) => t.pnlCzk < 0).reduce((sum, t) => sum + t.pnlCzk, 0));
  const profitFactor = grossLossCzk > 0 ? Number((grossProfitCzk / grossLossCzk).toFixed(2)) : grossProfitCzk > 0 ? 9.99 : 0;
  const rValues = closed.map((t) => getTradeRMultiple(t, t.pnlCzk, fxRates));
  const avgRMultiple = rValues.length > 0 ? Number((rValues.reduce((sum, r) => sum + r, 0) / rValues.length).toFixed(2)) : 0;

  const firstDate = new Date(closed[0].openedAt).getTime();
  const lastDate = new Date(closed[closed.length - 1].closedAt ?? closed[closed.length - 1].openedAt).getTime();
  const weeksSpan = Math.max(1, (lastDate - firstDate) / (1000 * 60 * 60 * 24 * 7));
  const avgTradesPerWeek = Number((trades.length / weeksSpan).toFixed(1));
  const lastTrade = closed[closed.length - 1];
  const lastDateFormatted = new Date(lastTrade.closedAt ?? lastTrade.openedAt).toLocaleDateString("cs-CZ");

  return {
    avgMonthlyPct, avgQuarterlyPct, winRatePct, avgTradesPerWeek, realizedPnlCzk: Number(realizedPnlCzk.toFixed(0)), closedCount: closed.length, openCount: open.length, maxDrawdownPct: Number(maxDrawdownPct.toFixed(2)), maxDrawdownCzk: Math.round(maxDrawdownCzk), profitFactor, avgRMultiple, lastCountedTradeLabel: `${lastTrade.ticker}, ${lastDateFormatted}`, equityCurve,
  };
}

function calculatePortfolioHeat(trades: any[], tradingEquityCzk: number, fxRates: Record<string, number>) {
  const openTrades = trades.filter((t) => t.status === "OPEN");
  let totalOpenRiskCzk = 0;
  for (const t of openTrades) {
    const openRiskNative = t.direction === "LONG" ? Math.max(0, t.entryPrice - t.stopLoss) : Math.max(0, t.stopLoss - t.entryPrice);
    const fxToCzk = fxRates[t.currency] ?? (t.currency === "CZK" ? 1 : 23.85);
    totalOpenRiskCzk += openRiskNative * t.quantity * fxToCzk;
  }
  const heatPct = tradingEquityCzk > 0 ? Number(((totalOpenRiskCzk / tradingEquityCzk) * 100).toFixed(2)) : 0;
  return { totalOpenRiskCzk: Math.round(totalOpenRiskCzk), heatPct };
}

export default function App() {
  const [fxRates, setFxRates] = useState<Record<string, number>>(DEFAULT_FX_RATES);
  const [fxDate, setFxDate] = useState<string>("ČNB");
  const [activeBucket, setActiveBucket] = useState<"invest" | "trading">("trading");
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [rawHoldings, setRawHoldings] = useState<any[]>(INITIAL_HOLDINGS);
  const [cashReserveCzk, setCashReserveCzk] = useState<number>(4200);
  const [selectedTicker, setSelectedTicker] = useState<string>("KO");
  const [orderShares, setOrderShares] = useState<string>("5");
  const [baseTradingDepositCzk, setBaseTradingDepositCzk] = useState<number>(6500);
  const [trades, setTrades] = useState<any[]>(INITIAL_SAMPLE_TRADES);
  const [ticker, setTicker] = useState<string>("BTC");
  const [direction, setDirection] = useState<"LONG" | "SHORT">("LONG");
  const [currency, setCurrency] = useState<string>("USD");
  const [entryPrice, setEntryPrice] = useState<string>("95000");
  const [stopLossPrice, setStopLossPrice] = useState<string>("92500");
  const [takeProfitPrice, setTakeProfitPrice] = useState<string>("101000");
  const [riskPct, setRiskPct] = useState<number>(1.5);
  const [sizingMode, setSizingMode] = useState<"risk" | "amount">("amount");
  const [targetAmountCzk, setTargetAmountCzk] = useState<string>("500");
  const [livePrices, setLivePrices] = useState<Record<string, LiveQuote>>({});
  const [exitPrices, setExitPrices] = useState<Record<string, string>>({});
  const [quoteErrors, setQuoteErrors] = useState<Record<string, string>>({});
  const [refreshingQuotes, setRefreshingQuotes] = useState(false);
  const [quoteRefreshKey, setQuoteRefreshKey] = useState(0);
  const [lastQuoteRefresh, setLastQuoteRefresh] = useState<number | null>(null);
  const [isDemoData, setIsDemoData] = useState(true);
  const [storageReady, setStorageReady] = useState(false);
  const [brokerSnapshot, setBrokerSnapshot] = useState<BrokerSnapshot | null>(null);
  const [brokerLoading, setBrokerLoading] = useState(false);
  const [brokerError, setBrokerError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedHoldings = window.localStorage.getItem(STORAGE_KEYS.HOLDINGS);
      const savedTrades = window.localStorage.getItem(STORAGE_KEYS.TRADES);
      const savedCash = window.localStorage.getItem(STORAGE_KEYS.CASH_RESERVE);
      const savedDeposit = window.localStorage.getItem(STORAGE_KEYS.TRADING_DEPOSIT);
      const savedDemoData = window.localStorage.getItem(STORAGE_KEYS.DEMO_DATA);
      if (savedHoldings) setRawHoldings(JSON.parse(savedHoldings));
      if (savedTrades) setTrades(JSON.parse(savedTrades));
      if (savedCash) setCashReserveCzk(Number(JSON.parse(savedCash)));
      if (savedDeposit) setBaseTradingDepositCzk(Number(JSON.parse(savedDeposit)));
      if (savedDemoData !== null) setIsDemoData(savedDemoData === "true");
    } catch {
      // Ponechat výchozí ukázková data při poškozeném localStorage.
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    fetch("/api/quote")
      .then((res) => res.json())
      .then((data) => {
        if (data?.fxRates) setFxRates(data.fxRates);
        if (data?.fxDate) setFxDate(data.fxDate);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    window.localStorage.setItem(STORAGE_KEYS.HOLDINGS, JSON.stringify(rawHoldings));
  }, [rawHoldings, storageReady]);
  useEffect(() => {
    if (!storageReady) return;
    window.localStorage.setItem(STORAGE_KEYS.TRADES, JSON.stringify(trades));
  }, [trades, storageReady]);
  useEffect(() => {
    if (!storageReady) return;
    window.localStorage.setItem(STORAGE_KEYS.CASH_RESERVE, JSON.stringify(cashReserveCzk));
  }, [cashReserveCzk, storageReady]);
  useEffect(() => {
    if (!storageReady) return;
    window.localStorage.setItem(STORAGE_KEYS.TRADING_DEPOSIT, JSON.stringify(baseTradingDepositCzk));
  }, [baseTradingDepositCzk, storageReady]);
  useEffect(() => {
    if (!storageReady) return;
    window.localStorage.setItem(STORAGE_KEYS.DEMO_DATA, String(isDemoData));
  }, [isDemoData, storageReady]);

  const openTrades = trades.filter((t) => t.status === "OPEN");
  const closedTrades = trades.filter((t) => t.status === "CLOSED");
  const quoteTickers = useMemo(
    () => Array.from(new Set([selectedTicker, ...rawHoldings.map((h) => h.ticker), ...openTrades.map((t) => t.ticker)])).filter(Boolean).sort(),
    [selectedTicker, rawHoldings, openTrades.map((t) => t.ticker).join(",")]
  );
  const quoteTickerKey = quoteTickers.join(",");

  useEffect(() => {
    if (!quoteTickerKey) return;
    let cancelled = false;
    const refresh = async () => {
      setRefreshingQuotes(true);
      const results = await Promise.all(quoteTickers.map(async (symbol) => {
        try {
          const response = await fetch(`/api/quote?ticker=${encodeURIComponent(symbol)}&priceOnly=1`);
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const data = await response.json();
          if (!Number.isFinite(data?.currentPrice) || data.currentPrice <= 0) {
            throw new Error("Poslední cena není dostupná");
          }
          const quote: LiveQuote = {
            price: Number(data.currentPrice),
            currency: String(data.currency || "USD").toUpperCase(),
            timestamp: typeof data.priceTimestamp === "number" ? data.priceTimestamp : null,
          };
          return { symbol, quote };
        } catch (error) {
          return { symbol, error: error instanceof Error ? error.message : "Neznámá chyba" };
        }
      }));
      if (!cancelled) {
        const successful = results.filter((result): result is { symbol: string; quote: LiveQuote } => "quote" in result);
        const failures = results.filter((result): result is { symbol: string; error: string } => "error" in result);
        if (successful.length) {
          setLivePrices((current) => ({ ...current, ...Object.fromEntries(successful.map(({ symbol, quote }) => [symbol, quote])) }));
        }
        setQuoteErrors(Object.fromEntries(failures.map(({ symbol, error }) => [symbol, error])));
        setLastQuoteRefresh(Date.now());
        setRefreshingQuotes(false);
      }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 120_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [quoteTickerKey, quoteRefreshKey]);

  const holdings = useMemo(() => rawHoldings.map((h) => enrichHolding(h, fxRates, livePrices[h.ticker])), [rawHoldings, fxRates, livePrices]);
  const investValueCzk = useMemo(() => Number((holdings.reduce((s, h) => s + h.valueCzk, 0) + cashReserveCzk).toFixed(2)), [holdings, cashReserveCzk]);
  const tradingKpis = useMemo(() => calculateTradingKpis(trades, baseTradingDepositCzk, fxRates), [trades, baseTradingDepositCzk, fxRates]);
  const openPnlCzk = openTrades.reduce((sum, trade) => {
    const quote = livePrices[trade.ticker];
    if (!quote) return sum;
    return sum + tradePnlAtPrice(trade, quote.price, quote.currency, fxRates);
  }, 0);
  const unpricedOpenTradeCount = openTrades.filter((trade) => !livePrices[trade.ticker]).length;
  const tradingEquityCzk = Math.max(0, baseTradingDepositCzk + tradingKpis.realizedPnlCzk + openPnlCzk);
  const portfolioHeat = useMemo(() => calculatePortfolioHeat(trades, tradingEquityCzk, fxRates), [trades, tradingEquityCzk, fxRates]);
  const allocation = useMemo(() => calculateAllocationSplit(investValueCzk, tradingEquityCzk, 65), [investValueCzk, tradingEquityCzk]);
  const plan = useMemo(() => calculatePositionPlan({ direction, currency, entryPrice: Number(entryPrice) || 0, stopLossPrice: Number(stopLossPrice) || 0, takeProfitPrice: Number(takeProfitPrice) || 0, riskPct, sizingMode, targetAmountCzk: Number(targetAmountCzk) || 0, tradingAccountCzk: tradingEquityCzk, fxRates }), [direction, currency, entryPrice, stopLossPrice, takeProfitPrice, riskPct, sizingMode, targetAmountCzk, tradingEquityCzk, fxRates]);

  const activePreset = PRESET_ASSETS.find((p) => p.ticker === selectedTicker) ?? PRESET_ASSETS[0];
  const activePresetQuote = livePrices[activePreset.ticker];
  const activePresetPrice = activePresetQuote?.price ?? activePreset.priceNative;
  const activePresetCurrency = activePresetQuote?.currency ?? activePreset.currency;

  const handleLoadLiveBtc = async () => {
    try {
      const res = await fetch("/api/quote?ticker=BTC&priceOnly=1");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Number.isFinite(data?.currentPrice) || data.currentPrice <= 0) {
        setStatusBanner("Aktuální cena BTC není dostupná. Zadej vstup ručně.");
        return;
      }
      const price = Number(data.currentPrice);
      setLivePrices((p) => ({ ...p, BTC: { price, currency: data.currency || "USD", timestamp: data.priceTimestamp ?? null } }));
      setTicker("BTC");
      setEntryPrice(String(price));
      setStopLossPrice(String(Number((price * 0.975).toFixed(2))));
      setTakeProfitPrice(String(Number((price * 1.06).toFixed(2))));
      setStatusBanner(`Poslední dostupná cena BTC načtena: ${price} ${data.currency || "USD"}.`);
    } catch {
      setStatusBanner("Nepodařilo se načíst živou cenu BTC.");
    }
  };

  const handleOpenTrade = () => {
    if (!plan.isValid) return;
    setTrades((prev) => [{
      id: "tr-" + Date.now(),
      ticker: ticker.toUpperCase(),
      name: `${ticker.toUpperCase()} (${direction})`,
      direction,
      currency,
      quantity: plan.recommendedUnits,
      entryPrice: Number(entryPrice),
      stopLoss: Number(stopLossPrice),
      initialStopLoss: Number(stopLossPrice),
      initialRiskCzk: plan.potentialLossCzk,
      takeProfit: Number(takeProfitPrice),
      riskPct: plan.effectiveRiskPct,
      rrr: plan.rrr,
      status: "OPEN",
      openedAt: new Date().toISOString().slice(0, 10),
      pnlCzk: 0,
      aiNote: `Risk ${plan.potentialLossCzk} Kč · RRR 1:${plan.rrr}`,
    }, ...prev]);
    setStatusBanner(`Otevřen obchod ${ticker.toUpperCase()} (${plan.recommendedUnits} ks).`);
  };

  const handleCloseTrade = (t: any, exitPrice: number) => {
    const diff = t.direction === "LONG" ? exitPrice - t.entryPrice : t.entryPrice - exitPrice;
    const fx = fxRates[t.currency] ?? 23.85;
    const pnlCzk = Math.round(diff * t.quantity * fx);
    setTrades((prev) => prev.map((x) => (x.id === t.id ? { ...x, status: "CLOSED", exitPrice, closedAt: new Date().toISOString().slice(0, 10), pnlCzk } : x)));
    setStatusBanner(`Obchod ${t.ticker} uzavřen (${pnlCzk >= 0 ? "+" : ""}${pnlCzk} Kč).`);
  };

  const handleBuyPreset = () => {
    const quantity = Number(orderShares);
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setStatusBanner("Zadej kladný počet kusů.");
      return;
    }
    if (!activePresetQuote) {
      setStatusBanner(`Cena ${activePreset.ticker} není dostupná, nákup nelze zaúčtovat.`);
      return;
    }
    const fx = fxRates[activePresetCurrency] ?? (activePresetCurrency === "CZK" ? 1 : undefined);
    if (fx === undefined) {
      setStatusBanner(`Chybí kurz pro měnu ${activePresetCurrency}.`);
      return;
    }
    const cost = quantity * activePresetPrice * fx;
    if (cost > cashReserveCzk) {
      setStatusBanner("Na nákup není dostatek hotovosti.");
      return;
    }
    setCashReserveCzk((cash) => cash - cost);
    setRawHoldings((current) => {
      const existing = current.find((holding) => holding.ticker === activePreset.ticker);
      if (existing) {
        return current.map((holding) => {
          if (holding.ticker !== activePreset.ticker) return holding;
          const totalQuantity = holding.quantity + quantity;
          const avgPriceNative = ((holding.quantity * holding.avgPriceNative) + (quantity * activePresetPrice)) / totalQuantity;
          return { ...holding, quantity: totalQuantity, avgPriceNative, currentPriceNative: activePresetPrice, currency: activePresetCurrency };
        });
      }
      return [...current, {
        id: `${activePreset.ticker.toLowerCase()}-${Date.now()}`,
        ticker: activePreset.ticker,
        name: activePreset.name,
        assetType: activePreset.assetType,
        layer: activePreset.layer,
        role: activePreset.role,
        currency: activePresetCurrency,
        quantity,
        avgPriceNative: activePresetPrice,
        currentPriceNative: activePresetPrice,
        targetWeightPct: activePreset.targetWeightPct,
        plainNote: activePreset.plainNote,
      }];
    });
    setStatusBanner(`Simulovaný nákup ${quantity} ks ${activePreset.ticker} za ${cost.toLocaleString("cs-CZ")} Kč. Broker není propojen.`);
  };

  const handleExportTrades = () => {
    const header = "ticker,direction,status,quantity,entry,stop,take_profit,exit,pnl_czk,opened,closed";
    const rows = trades.map((t) => [
      t.ticker, t.direction, t.status, t.quantity, t.entryPrice, t.stopLoss, t.takeProfit,
      t.exitPrice ?? "", t.pnlCzk, t.openedAt, t.closedAt ?? "",
    ].join(","));
    const url = URL.createObjectURL(new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "earth-invest-trades.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleClearDemoData = () => {
    if (!window.confirm("Odebrat všechna předvyplněná ukázková data a začít s prázdnou evidencí?")) return;
    setRawHoldings([]);
    setTrades([]);
    setCashReserveCzk(0);
    setBaseTradingDepositCzk(0);
    setIsDemoData(false);
    setStatusBanner("Ukázková data byla odstraněna. Evidence zůstává pouze v tomto prohlížeči.");
  };

  const handleSyncBroker = async () => {
    setBrokerLoading(true);
    setBrokerError(null);
    try {
      const response = await fetch("/api/broker", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || `Chyba serveru (${response.status}).`);
      setBrokerSnapshot(data as BrokerSnapshot);
    } catch (error) {
      setBrokerError(error instanceof Error ? error.message : "Propojení s Trading 212 se nezdařilo.");
      setBrokerSnapshot(null);
    } finally {
      setBrokerLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF1EA] text-[#1F3028] p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-6 pb-20">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D8E1D6] bg-white/80 px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-[#557B62]" />
            <h1 className="text-2xl font-bold">Earth Invest</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#EDF3E9] text-[#718078] border border-[#D8E1D6]">
              65 % Investice · 35 % Trading · {fxDate}
            </span>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setActiveBucket("invest")} className={`px-4 py-2 rounded-xl text-xs font-bold ${activeBucket === "invest" ? "bg-[#7FB088] text-[#F8FAF5]" : "bg-[#FFFFFF] text-[#718078]"}`}>
              65 % Investice
            </button>
            <button onClick={() => setActiveBucket("trading")} className={`px-4 py-2 rounded-xl text-xs font-bold ${activeBucket === "trading" ? "bg-[#D48C5E] text-[#F8FAF5]" : "bg-[#FFFFFF] text-[#718078]"}`}>
              35 % Trading ({openTrades.length})
            </button>
          </div>
          <div className="flex w-full items-center justify-between gap-3 border-t border-[#E7EBE4] pt-2 text-[11px] text-[#718078]">
            <span>
              Zdroj: Yahoo Finance · poslední dostupné ceny
              {lastQuoteRefresh ? ` · načteno ${new Date(lastQuoteRefresh).toLocaleTimeString("cs-CZ")}` : ""}
            </span>
            <button
              onClick={() => setQuoteRefreshKey((key) => key + 1)}
              disabled={refreshingQuotes}
              className="flex items-center gap-1 rounded-lg border border-[#D8E1D6] bg-white px-2.5 py-1.5 font-bold text-[#557B62] disabled:opacity-50"
            >
              <RefreshCw size={13} className={refreshingQuotes ? "animate-spin" : ""} />
              {refreshingQuotes ? "Načítám" : "Obnovit ceny"}
            </button>
          </div>
        </header>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6D8C8] bg-[#FBF4EA] px-4 py-3 text-xs text-[#795A42]">
          <div>
            <strong>{isDemoData ? "UKÁZKOVÁ DATA" : "MÍSTNÍ EVIDENCE"} · Bez propojení s brokerem.</strong>
            <span className="ml-1">Obchody a nákupy pouze simuluje; změny se ukládají jen v tomto prohlížeči.</span>
          </div>
          {isDemoData && (
            <button onClick={handleClearDemoData} className="rounded-lg border border-[#D8B99D] px-2.5 py-1.5 font-bold">
              Odstranit ukázková data
            </button>
          )}
        </section>

        {statusBanner && (
          <div className="bg-[#FFFFFF] border border-[#7FB088]/40 px-4 py-3 rounded-xl flex justify-between text-xs">
            <span>{statusBanner}</span>
            <button onClick={() => setStatusBanner(null)} className="text-[#718078]">Zavřít</button>
          </div>
        )}

        <section className="bg-[#FFFFFF] border border-[#D8E1D6] rounded-2xl p-5 space-y-3">
          <div className="flex justify-between items-baseline">
            <div>
              <div className="text-xs text-[#718078] uppercase">Celkový kapitál</div>
              <div className="text-3xl font-bold">{allocation.totalCapitalCzk.toLocaleString("cs-CZ")} Kč</div>
            </div>
            <div className="text-xs text-[#718078]">
              Investice {allocation.actualInvestPct} % / Trading {allocation.actualTradingPct} %
            </div>
          </div>
          <div className="w-full h-3 rounded-full overflow-hidden flex bg-[#F8FAF5]">
            <div style={{ width: `${allocation.actualInvestPct}%` }} className="bg-[#7FB088]" />
            <div style={{ width: `${allocation.actualTradingPct}%` }} className="bg-[#D48C5E]" />
          </div>
        </section>

        <section className="bg-[#FFFFFF] border border-[#D8E1D6] rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold">Trading 212 · pouze pro čtení</h2>
              <p className="mt-1 text-xs text-[#718078]">
                Načte účet, portfolio a historii příkazů. Nic neodesílá brokerovi ani nepřepisuje místní evidenci.
              </p>
            </div>
            <button onClick={handleSyncBroker} disabled={brokerLoading} className="flex items-center gap-2 rounded-xl bg-[#557B62] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
              <RefreshCw size={14} className={brokerLoading ? "animate-spin" : ""} />
              {brokerLoading ? "Načítám účet" : "Načíst účet"}
            </button>
          </div>
          {brokerError && <p role="alert" className="mt-3 rounded-lg bg-[#FBF4EA] px-3 py-2 text-xs text-[#795A42]">{brokerError}</p>}
          {brokerSnapshot && (
            <div className="mt-3 border-t border-[#E7EBE4] pt-3">
              <p className="text-xs font-bold text-[#557B62]">
                Připojeno k {brokerSnapshot.environment === "demo" ? "demo" : "LIVE"} účtu · načteno {new Date(brokerSnapshot.fetchedAt).toLocaleString("cs-CZ")}
              </p>
              <div className="mt-2 grid gap-2 md:grid-cols-3">
                {([
                  ["Informace o účtu", brokerSnapshot.account],
                  ["Portfolio", brokerSnapshot.portfolio],
                  ["Historie příkazů", brokerSnapshot.orders],
                ] as const).map(([label, value]) => (
                  <details key={label} className="rounded-lg border border-[#E7EBE4] bg-[#F8FAF5] p-2">
                    <summary className="cursor-pointer text-xs font-bold">{label}</summary>
                    <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words text-[10px] text-[#55695E]">{JSON.stringify(value, null, 2)}</pre>
                  </details>
                ))}
              </div>
            </div>
          )}
        </section>

        {activeBucket === "invest" ? (
          <section className="bg-[#FFFFFF] border border-[#D8E1D6] rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-bold">Investiční jádro (65 %) · Hotovost: {cashReserveCzk.toLocaleString("cs-CZ")} Kč</h2>
              <div className="flex gap-1.5">
                {PRESET_ASSETS.slice(0, 5).map((p) => (
                  <button key={p.ticker} onClick={() => setSelectedTicker(p.ticker)} className={`px-2.5 py-1 rounded-lg text-xs border ${selectedTicker === p.ticker ? "border-[#7FB088] bg-[#7FB088]/20" : "border-[#D8E1D6] bg-[#F8FAF5]"}`}>
                    {p.ticker}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-3 items-center bg-[#F8FAF5] p-4 rounded-xl">
              <div className="min-w-[180px] flex-1">
                <p className="font-bold">{activePreset.name}</p>
                <p className="text-xs text-[#718078]">
                  {activePresetQuote
                    ? `Poslední cena: ${activePresetPrice} ${activePresetCurrency}`
                    : `Ukázková cena ${activePreset.priceNative} ${activePreset.currency} · čekám na tržní data`}
                  {quoteErrors[activePreset.ticker] ? ` · ${quoteErrors[activePreset.ticker]}` : ""}
                </p>
              </div>
              <input type="number" value={orderShares} onChange={(e) => setOrderShares(e.target.value)} className="w-20 bg-[#FFFFFF] border border-[#D8E1D6] rounded-lg px-2 py-1 text-sm font-bold" />
              <button onClick={handleBuyPreset} disabled={!activePresetQuote} className="px-4 py-1.5 rounded-lg bg-[#557B62] text-white text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40">
                Simulovat nákup
              </button>
            </div>
            <div className="divide-y divide-[#D8E1D6]">
              {holdings.map((h: any) => (
                <div key={h.id} className="py-3 flex justify-between text-sm">
                  <div>
                    <strong>{h.name}</strong> ({h.ticker}) · {h.quantity} ks
                    <div className="text-xs text-[#718078]">
                      {h.currentPriceNative} {h.currency} · P/L {h.pnlCzk >= 0 ? "+" : ""}{h.pnlCzk.toLocaleString("cs-CZ")} Kč
                      {livePrices[h.ticker]?.timestamp ? ` · cena k ${new Date((livePrices[h.ticker]?.timestamp ?? 0) * 1000).toLocaleString("cs-CZ")}` : " · čas ceny není dostupný"}
                      {quoteErrors[h.ticker] ? ` · neaktualizováno (${quoteErrors[h.ticker]})` : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="font-bold">{h.valueCzk.toLocaleString("cs-CZ")} Kč</div>
                    <button onClick={() => {
                      const rawQty = window.prompt(`Kolik ks ${h.ticker} chceš prodat?`, String(h.quantity));
                      if (!rawQty) return;
                      const qty = Number(rawQty);
                      if (!Number.isFinite(qty) || qty <= 0 || qty > h.quantity) {
                        setStatusBanner("Neplatný počet kusů.");
                        return;
                      }
                      const proceeds = qty * h.currentPriceNative * (fxRates[h.currency] ?? 23.85);
                      setCashReserveCzk((c) => c + proceeds);
                      setRawHoldings((prev) => prev.map((x) => x.id === h.id ? { ...x, quantity: x.quantity - qty } : x).filter((x) => x.quantity > 0.000001));
                      setStatusBanner(`Prodáno ${qty} ks ${h.ticker} za ${proceeds.toLocaleString("cs-CZ")} Kč.`);
                    }} className="px-2 py-1 rounded-lg border border-[#D8E1D6] text-[#A66A48] text-xs">
                      Prodat
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <div className="space-y-6">
            <section className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="bg-[#FFFFFF] border border-[#D8E1D6] rounded-2xl p-4">
                <div className="text-xs text-[#718078]">Průměr / měsíc</div>
                <div className="text-2xl font-bold text-[#7FB088] mt-1">+{tradingKpis.avgMonthlyPct} %</div>
              </div>
              <div className="bg-[#FFFFFF] border border-[#D8E1D6] rounded-2xl p-4">
                <div className="text-xs text-[#718078]">Win Rate</div>
                <div className="text-2xl font-bold text-[#7FB088] mt-1">{tradingKpis.winRatePct} %</div>
              </div>
              <div className="bg-[#FFFFFF] border border-[#D8E1D6] rounded-2xl p-4">
                <div className="text-xs text-[#718078]">Portfolio Heat</div>
                <div className="text-2xl font-bold text-[#D48C5E] mt-1">{portfolioHeat.heatPct} %</div>
              </div>
              <div className="bg-[#FFFFFF] border border-[#D8E1D6] rounded-2xl p-4">
                <div className="text-xs text-[#718078]">Profit Factor / Avg R</div>
                <div className="text-2xl font-bold mt-1">{tradingKpis.profitFactor} / {tradingKpis.avgRMultiple}R</div>
              </div>
              <div className="bg-[#FFFFFF] border border-[#D8E1D6] rounded-2xl p-4">
                <div className="text-xs text-[#718078]">Otevřený P&L (odhad)</div>
                <div className={`text-2xl font-bold mt-1 ${openPnlCzk >= 0 ? "text-[#557B62]" : "text-[#A66A48]"}`}>
                  {openPnlCzk >= 0 ? "+" : ""}{openPnlCzk.toLocaleString("cs-CZ")} Kč
                </div>
              </div>
            </section>
            {unpricedOpenTradeCount > 0 && (
              <div className="rounded-xl border border-[#E6D8C8] bg-[#FBF4EA] px-4 py-3 text-xs text-[#795A42]">
                U {unpricedOpenTradeCount} otevřených pozic není dostupná cena; otevřený P&L a Trading equity jsou proto neúplné.
              </div>
            )}

            <section className="bg-[#FFFFFF] border border-[#D8E1D6] rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-bold">AI Příprava obchodu & Kalkulačka rizika</h2>
                <div className="flex items-center gap-2">
                  <label className="text-[10px] text-[#718078]">
                    Základní vklad Trading
                    <input type="number" min="0" value={baseTradingDepositCzk} onChange={(e) => setBaseTradingDepositCzk(Math.max(0, Number(e.target.value) || 0))} className="ml-2 w-24 bg-white border border-[#D8E1D6] rounded-lg px-2 py-1 text-[#1F3028]" />
                  </label>
                  <button onClick={handleLoadLiveBtc} className="px-3 py-1.5 rounded-xl bg-[#F1DFCE] text-[#9A6041] text-xs font-bold">
                    Načíst živé BTC
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-xs">
                <input value={ticker} onChange={(e) => setTicker(e.target.value.toUpperCase())} placeholder="Ticker" className="bg-white border border-[#D8E1D6] rounded-xl px-3 py-2 font-bold" />
                <select value={direction} onChange={(e) => setDirection(e.target.value as "LONG" | "SHORT")} className="bg-white border border-[#D8E1D6] rounded-xl px-3 py-2">
                  <option value="LONG">LONG</option>
                  <option value="SHORT">SHORT</option>
                </select>
                <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="bg-white border border-[#D8E1D6] rounded-xl px-3 py-2">
                  <option>CZK</option><option>USD</option><option>EUR</option><option>GBP</option>
                </select>
                <input type="number" value={entryPrice} onChange={(e) => setEntryPrice(e.target.value)} placeholder="Vstup" className="bg-white border border-[#D8E1D6] rounded-xl px-3 py-2" />
                <input type="number" value={stopLossPrice} onChange={(e) => setStopLossPrice(e.target.value)} placeholder="Stop-Loss" className="bg-white border border-[#D8E1D6] rounded-xl px-3 py-2" />
                <input type="number" value={takeProfitPrice} onChange={(e) => setTakeProfitPrice(e.target.value)} placeholder="Take-Profit" className="bg-white border border-[#D8E1D6] rounded-xl px-3 py-2" />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="flex rounded-xl border border-[#D8E1D6] p-1 bg-[#EDF3E9]">
                  <button onClick={() => setSizingMode("risk")} className={`flex-1 rounded-lg px-2 py-1 font-bold ${sizingMode === "risk" ? "bg-white text-[#557B62]" : "text-[#718078]"}`}>Dle rizika</button>
                  <button onClick={() => setSizingMode("amount")} className={`flex-1 rounded-lg px-2 py-1 font-bold ${sizingMode === "amount" ? "bg-white text-[#557B62]" : "text-[#718078]"}`}>Dle částky</button>
                </div>
                {sizingMode === "risk" ? (
                  <label className="text-[#718078]">Riziko účtu %
                    <input type="number" min="0.1" max="10" step="0.1" value={riskPct} onChange={(e) => setRiskPct(Number(e.target.value))} className="mt-1 w-full bg-white border border-[#D8E1D6] rounded-xl px-3 py-2 text-[#1F3028]" />
                  </label>
                ) : (
                  <label className="text-[#718078]">Cílová hodnota
                    <input type="number" min="50" step="50" value={targetAmountCzk} onChange={(e) => setTargetAmountCzk(e.target.value)} className="mt-1 w-full bg-white border border-[#D8E1D6] rounded-xl px-3 py-2 text-[#1F3028]" />
                  </label>
                )}
                <button onClick={handleOpenTrade} disabled={!plan.isValid} className="bg-[#557B62] text-white font-bold rounded-xl px-3 py-2 disabled:opacity-40">
                  Otevřít ({plan.recommendedUnits} ks)
                </button>
              </div>
              {plan.isValid && (
                <div className="text-xs text-[#718078]">
                  Pozice: <strong className="text-[#1F3028]">{plan.positionValueCzk} Kč</strong> · Max. ztráta: <strong className="text-[#D48C5E]">-{plan.potentialLossCzk} Kč</strong> · Cílový zisk: <strong className="text-[#7FB088]">+{plan.potentialProfitCzk} Kč</strong> · RRR <strong className="text-[#1F3028]">1:{plan.rrr}</strong>
                </div>
              )}
            </section>

            <section className="bg-[#FFFFFF] border border-[#D8E1D6] rounded-2xl p-5 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold">Otevřené pozice ({openTrades.length})</h3>
                <button onClick={handleExportTrades} className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#D8E1D6] text-[#718078] text-xs">
                  <Download size={14} /> CSV
                </button>
              </div>
              {openTrades.map((t) => (
                <div key={t.id} className="bg-[#F8FAF5] border border-[#D8E1D6] rounded-xl p-3.5 flex flex-wrap justify-between items-center gap-2 text-xs">
                  <div>
                    <strong>{t.ticker}</strong> ({t.direction}) · {t.quantity} ks · Vstup {t.entryPrice} · SL {t.stopLoss} · TP {t.takeProfit}
                    <div className="mt-1 text-[#718078]">
                      {livePrices[t.ticker]
                        ? `Poslední cena ${livePrices[t.ticker].price} ${livePrices[t.ticker].currency} · Otevřený P&L ${tradePnlAtPrice(t, livePrices[t.ticker].price, livePrices[t.ticker].currency, fxRates).toLocaleString("cs-CZ")} Kč`
                        : `Cena není dostupná${quoteErrors[t.ticker] ? ` (${quoteErrors[t.ticker]})` : ""}`}
                      {livePrices[t.ticker]?.timestamp ? ` · k ${new Date((livePrices[t.ticker]?.timestamp ?? 0) * 1000).toLocaleString("cs-CZ")}` : ""}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => handleCloseTrade(t, t.takeProfit)} className="px-2.5 py-1 rounded bg-[#DDEAD7] text-[#557B62] font-bold">Zavřít TP</button>
                    <button onClick={() => handleCloseTrade(t, t.stopLoss)} className="px-2.5 py-1 rounded bg-[#F1DFCE] text-[#A66A48] font-bold">Zavřít SL</button>
                    <input type="number" step="any" placeholder="Výstupní cena" value={exitPrices[t.id] ?? ""} onChange={(e) => setExitPrices((p) => ({ ...p, [t.id]: e.target.value }))} className="w-28 border border-[#D8E1D6] rounded px-2 py-1" />
                    <button onClick={() => handleCloseTrade(t, Number(exitPrices[t.id]))} className="px-2.5 py-1 rounded bg-[#EDF3E9] text-[#55695E] font-bold">Zavřít ručně</button>
                    <button onClick={() => setTrades((prev) => prev.filter((x) => x.id !== t.id))} className="px-2 py-1 rounded text-[#A66A48]" title="Smazat obchod"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </section>

            <section className="bg-[#FFFFFF] border border-[#D8E1D6] rounded-2xl p-5 space-y-2">
              <h3 className="font-bold">Uzavřený deník ({closedTrades.length})</h3>
              {closedTrades.map((t) => (
                <div key={t.id} className="py-2 border-b border-[#D8E1D6] flex justify-between text-xs">
                  <span><strong>{t.name}</strong> ({getTradeRMultiple(t, t.pnlCzk, fxRates)}R)</span>
                  <span className={t.pnlCzk >= 0 ? "text-[#7FB088] font-bold" : "text-[#D48C5E] font-bold"}>
                    {t.pnlCzk >= 0 ? "+" : ""}{t.pnlCzk} Kč
                  </span>
                </div>
              ))}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
