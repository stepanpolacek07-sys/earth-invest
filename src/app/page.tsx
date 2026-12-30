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
};

function enrichHolding(h: any, fxRates: Record<string, number>) {
  const rate = fxRates[h.currency] ?? 23.85;
  const valueCzk = Number((h.quantity * h.currentPriceNative * rate).toFixed(2));
  const investedCzk = Number((h.quantity * h.avgPriceNative * rate).toFixed(2));
  const pnlCzk = Number((valueCzk - investedCzk).toFixed(2));
  return { ...h, valueCzk, investedCzk, pnlCzk };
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
  const [livePrices, setLivePrices] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch("/api/quote")
      .then((res) => res.json())
      .then((data) => {
        if (data?.fxRates) setFxRates(data.fxRates);
        if (data?.fxDate) setFxDate(data.fxDate);
      })
      .catch(() => {});
  }, []);

  const holdings = useMemo(() => rawHoldings.map((h) => enrichHolding(h, fxRates)), [rawHoldings, fxRates]);
  const investValueCzk = useMemo(() => Number((holdings.reduce((s, h) => s + h.valueCzk, 0) + cashReserveCzk).toFixed(2)), [holdings, cashReserveCzk]);
  const tradingKpis = useMemo(() => calculateTradingKpis(trades, baseTradingDepositCzk, fxRates), [trades, baseTradingDepositCzk, fxRates]);
  const tradingEquityCzk = Math.max(0, baseTradingDepositCzk + tradingKpis.realizedPnlCzk);
  const portfolioHeat = useMemo(() => calculatePortfolioHeat(trades, tradingEquityCzk, fxRates), [trades, tradingEquityCzk, fxRates]);
  const allocation = useMemo(() => calculateAllocationSplit(investValueCzk, tradingEquityCzk, 65), [investValueCzk, tradingEquityCzk]);
  const plan = useMemo(() => calculatePositionPlan({ direction, currency, entryPrice: Number(entryPrice) || 0, stopLossPrice: Number(stopLossPrice) || 0, takeProfitPrice: Number(takeProfitPrice) || 0, riskPct, sizingMode, targetAmountCzk: Number(targetAmountCzk) || 0, tradingAccountCzk: tradingEquityCzk, fxRates }), [direction, currency, entryPrice, stopLossPrice, takeProfitPrice, riskPct, sizingMode, targetAmountCzk, tradingEquityCzk, fxRates]);

  const activePreset = PRESET_ASSETS.find((p) => p.ticker === selectedTicker) ?? PRESET_ASSETS[0];
  const openTrades = trades.filter((t) => t.status === "OPEN");
  const closedTrades = trades.filter((t) => t.status === "CLOSED");

  const handleLoadLiveBtc = async () => {
    try {
      const res = await fetch("/api/quote?ticker=BTC");
      const data = await res.json();
      const price = data?.currentPrice ?? 95000;
      setLivePrices((p) => ({ ...p, BTC: price }));
      setTicker("BTC");
      setEntryPrice(String(price));
      setStopLossPrice(String(Number((price * 0.975).toFixed(2))));
      setTakeProfitPrice(String(Number((price * 1.06).toFixed(2))));
      setStatusBanner(`Živá cena BTC načtena: ${price} USD (kurz ČNB ${fxDate}).`);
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

  return (
    <div className="min-h-screen bg-[#0D1310] text-[#EAE2D3] p-4 md:p-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-6 pb-20">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#24352D] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="h-3 w-3 rounded-full bg-[#7FB088]" />
            <h1 className="text-2xl font-bold">Earth Invest</h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#15201B] text-[#9BB0A5] border border-[#24352D]">
              65 % Investice · 35 % Trading · {fxDate}
            </span>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setActiveBucket("invest")} className={`px-4 py-2 rounded-xl text-xs font-bold ${activeBucket === "invest" ? "bg-[#7FB088] text-[#0D1310]" : "bg-[#15201B] text-[#9BB0A5]"}`}>
              65 % Investice
            </button>
            <button onClick={() => setActiveBucket("trading")} className={`px-4 py-2 rounded-xl text-xs font-bold ${activeBucket === "trading" ? "bg-[#D48C5E] text-[#0D1310]" : "bg-[#15201B] text-[#9BB0A5]"}`}>
              35 % Trading ({openTrades.length})
            </button>
          </div>
        </header>

        {statusBanner && (
          <div className="bg-[#15201B] border border-[#7FB088]/40 px-4 py-3 rounded-xl flex justify-between text-xs">
            <span>{statusBanner}</span>
            <button onClick={() => setStatusBanner(null)} className="text-[#9BB0A5]">Zavřít</button>
          </div>
        )}

        <section className="bg-[#15201B] border border-[#24352D] rounded-2xl p-5 space-y-3">
          <div className="flex justify-between items-baseline">
            <div>
              <div className="text-xs text-[#9BB0A5] uppercase">Celkový kapitál</div>
              <div className="text-3xl font-bold">{allocation.totalCapitalCzk.toLocaleString("cs-CZ")} Kč</div>
            </div>
            <div className="text-xs text-[#9BB0A5]">
              Investice {allocation.actualInvestPct} % / Trading {allocation.actualTradingPct} %
            </div>
          </div>
          <div className="w-full h-3 rounded-full overflow-hidden flex bg-[#0D1310]">
            <div style={{ width: `${allocation.actualInvestPct}%` }} className="bg-[#7FB088]" />
            <div style={{ width: `${allocation.actualTradingPct}%` }} className="bg-[#D48C5E]" />
          </div>
        </section>

        {activeBucket === "invest" ? (
          <section className="bg-[#15201B] border border-[#24352D] rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-bold">Investiční jádro (65 %) · Hotovost: {cashReserveCzk.toLocaleString("cs-CZ")} Kč</h2>
              <div className="flex gap-1.5">
                {PRESET_ASSETS.slice(0, 5).map((p) => (
                  <button key={p.ticker} onClick={() => setSelectedTicker(p.ticker)} className={`px-2.5 py-1 rounded-lg text-xs border ${selectedTicker === p.ticker ? "border-[#7FB088] bg-[#7FB088]/20" : "border-[#24352D] bg-[#0D1310]"}`}>
                    {p.ticker}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-3 items-center bg-[#0D1310] p-4 rounded-xl">
              <span className="font-bold">{activePreset.name} ({activePreset.priceNative} {activePreset.currency})</span>
              <input type="number" value={orderShares} onChange={(e) => setOrderShares(e.target.value)} className="w-20 bg-[#15201B] border border-[#24352D] rounded-lg px-2 py-1 text-sm font-bold" />
              <button onClick={() => {
                const qty = Number(orderShares) || 0;
                if (qty <= 0) return;
                const cost = qty * activePreset.priceNative * (fxRates[activePreset.currency] ?? 23.85);
                setCashReserveCzk((c) => Math.max(0, c - cost));
                setRawHoldings((prev) => prev.map((h) => h.ticker === activePreset.ticker ? { ...h, quantity: h.quantity + qty } : h));
                setStatusBanner(`Nakoupeno ${qty} ks ${activePreset.ticker}.`);
              }} className="px-4 py-1.5 rounded-lg bg-[#7FB088] text-[#0D1310] text-xs font-bold">
                Koupit {orderShares} ks
              </button>
            </div>
            <div className="divide-y divide-[#24352D]">
              {holdings.map((h: any) => (
                <div key={h.id} className="py-3 flex justify-between text-sm">
                  <div><strong>{h.name}</strong> ({h.ticker}) · {h.quantity} ks</div>
                  <div className="font-bold">{h.valueCzk.toLocaleString("cs-CZ")} Kč</div>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <div className="space-y-6">
            <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="bg-[#15201B] border border-[#24352D] rounded-2xl p-4">
                <div className="text-xs text-[#9BB0A5]">Průměr / měsíc</div>
                <div className="text-2xl font-bold text-[#7FB088] mt-1">+{tradingKpis.avgMonthlyPct} %</div>
              </div>
              <div className="bg-[#15201B] border border-[#24352D] rounded-2xl p-4">
                <div className="text-xs text-[#9BB0A5]">Win Rate</div>
                <div className="text-2xl font-bold text-[#7FB088] mt-1">{tradingKpis.winRatePct} %</div>
              </div>
              <div className="bg-[#15201B] border border-[#24352D] rounded-2xl p-4">
                <div className="text-xs text-[#9BB0A5]">Portfolio Heat</div>
                <div className="text-2xl font-bold text-[#D48C5E] mt-1">{portfolioHeat.heatPct} %</div>
              </div>
              <div className="bg-[#15201B] border border-[#24352D] rounded-2xl p-4">
                <div className="text-xs text-[#9BB0A5]">Profit Factor / Avg R</div>
                <div className="text-2xl font-bold mt-1">{tradingKpis.profitFactor} / {tradingKpis.avgRMultiple}R</div>
              </div>
            </section>

            <section className="bg-[#15201B] border border-[#24352D] rounded-2xl p-5 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-bold">AI Příprava obchodu & Kalkulačka rizika</h2>
                <button onClick={handleLoadLiveBtc} className="px-3 py-1.5 rounded-xl bg-[#D48C5E]/20 text-[#D48C5E] text-xs font-bold">
                  ⚡ Načíst živé BTC (500 Kč)
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
                <input value={ticker} onChange={(e) => setTicker(e.target.value.toUpperCase())} placeholder="Ticker" className="bg-[#0D1310] border border-[#24352D] rounded-xl px-3 py-2 font-bold" />
                <input type="number" value={entryPrice} onChange={(e) => setEntryPrice(e.target.value)} placeholder="Vstup" className="bg-[#0D1310] border border-[#24352D] rounded-xl px-3 py-2" />
                <input type="number" value={stopLossPrice} onChange={(e) => setStopLossPrice(e.target.value)} placeholder="Stop-Loss" className="bg-[#0D1310] border border-[#D48C5E]/50 rounded-xl px-3 py-2" />
                <input type="number" value={takeProfitPrice} onChange={(e) => setTakeProfitPrice(e.target.value)} placeholder="Take-Profit" className="bg-[#0D1310] border border-[#7FB088]/50 rounded-xl px-3 py-2" />
                <button onClick={handleOpenTrade} disabled={!plan.isValid} className="bg-[#7FB088] text-[#0D1310] font-bold rounded-xl px-3 py-2 disabled:opacity-40">
                  Otevřít ({plan.recommendedUnits} ks)
                </button>
              </div>
              {plan.isValid && (
                <div className="text-xs text-[#9BB0A5]">
                  Pozice: <strong className="text-[#EAE2D3]">{plan.positionValueCzk} Kč</strong> · Max. ztráta: <strong className="text-[#D48C5E]">-{plan.potentialLossCzk} Kč</strong> · Cílový zisk: <strong className="text-[#7FB088]">+{plan.potentialProfitCzk} Kč</strong> · RRR <strong className="text-[#EAE2D3]">1:{plan.rrr}</strong>
                </div>
              )}
            </section>

            <section className="bg-[#15201B] border border-[#24352D] rounded-2xl p-5 space-y-3">
              <h3 className="font-bold">Otevřené pozice ({openTrades.length})</h3>
              {openTrades.map((t) => (
                <div key={t.id} className="bg-[#0D1310] border border-[#24352D] rounded-xl p-3.5 flex flex-wrap justify-between items-center gap-2 text-xs">
                  <div>
                    <strong>{t.ticker}</strong> ({t.direction}) · {t.quantity} ks · Vstup {t.entryPrice} · SL {t.stopLoss} · TP {t.takeProfit}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleCloseTrade(t, t.takeProfit)} className="px-2.5 py-1 rounded bg-[#7FB088]/20 text-[#7FB088] font-bold">Zavřít TP</button>
                    <button onClick={() => handleCloseTrade(t, t.stopLoss)} className="px-2.5 py-1 rounded bg-[#D48C5E]/20 text-[#D48C5E] font-bold">Zavřít SL</button>
                  </div>
                </div>
              ))}
            </section>

            <section className="bg-[#15201B] border border-[#24352D] rounded-2xl p-5 space-y-2">
              <h3 className="font-bold">Uzavřený deník ({closedTrades.length})</h3>
              {closedTrades.map((t) => (
                <div key={t.id} className="py-2 border-b border-[#24352D] flex justify-between text-xs">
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
