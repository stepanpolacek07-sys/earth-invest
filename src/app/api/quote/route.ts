import { NextRequest, NextResponse } from "next/server";

const CNB_DAILY_URL =
  "https://www.cnb.cz/cs/financni-trhy/devizovy-trh/kurzy-devizoveho-trhu/kurzy-devizoveho-trhu/denni_kurz.txt";

const FALLBACK_RATES: Record<string, number> = {
  CZK: 1,
  USD: 23.85,
  EUR: 25.25,
  GBP: 30.15,
  GBX: 0.3015,
};

const YAHOO_SYMBOLS: Record<string, string> = {
  SXR8: "SXR8.DE",
  VWCE: "VWCE.DE",
  EUNL: "EUNL.DE",
  QDVE: "QDVE.DE",
  SSLN: "SSLN.L",
};

async function fetchCnbRates() {
  try {
    const res = await fetch(CNB_DAILY_URL, { next: { revalidate: 21600 } });
    if (!res.ok) throw new Error("CNB unavailable");
    const text = await res.text();
    const lines = text.trim().split("\n");
    const date = lines[0]?.split(" ")[0] ?? new Date().toLocaleDateString("cs-CZ");
    const rates: Record<string, number> = { CZK: 1 };

    for (const line of lines.slice(2)) {
      const parts = line.split("|");
      if (parts.length === 5) {
        const amount = Number(parts[2]);
        const code = parts[3].trim();
        const rate = Number(parts[4].replace(",", "."));
        if (amount > 0 && !Number.isNaN(rate)) {
          rates[code] = Number((rate / amount).toFixed(6));
        }
      }
    }
    if (rates.GBP) {
      rates.GBX = Number((rates.GBP / 100).toFixed(6));
    }
    return { date, rates };
  } catch {
    return { date: "Záložní kurz", rates: FALLBACK_RATES };
  }
}

export async function GET(req: NextRequest) {
  const rawTicker = req.nextUrl.searchParams.get("ticker")?.trim().toUpperCase() ?? "";
  const priceOnly = req.nextUrl.searchParams.get("priceOnly") === "1";
  const cnb = await fetchCnbRates();

  if (!rawTicker) {
    return NextResponse.json({
      fxDate: cnb.date,
      fxRates: cnb.rates,
    });
  }

  const yahooSymbol =
    rawTicker === "BTC"
      ? "BTC-USD"
      : rawTicker === "ETH"
        ? "ETH-USD"
        : rawTicker === "SOL"
          ? "SOL-USD"
          : YAHOO_SYMBOLS[rawTicker] ?? rawTicker;

  try {
    const [chartRes, searchRes] = await Promise.all([
      fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
          yahooSymbol
        )}?range=1mo&interval=1d`,
        {
          headers: { "User-Agent": "Mozilla/5.0" },
          next: { revalidate: 120 },
        }
      ),
      priceOnly ? Promise.resolve(null) : fetch(
          `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(
            yahooSymbol
          )}&newsCount=3&quotesCount=1`,
          {
            headers: { "User-Agent": "Mozilla/5.0" },
            next: { revalidate: 300 },
          }
        ),
    ]);

    let currentPrice: number | null = null;
    let priceTimestamp: number | null = null;
    let monthHigh: number | null = null;
    let monthLow: number | null = null;
    let currency = "USD";
    let assetType: "etf" | "stock" = [
      "SXR8",
      "VWCE",
      "EUNL",
      "QDVE",
      "VOO",
      "SPY",
      "QQQ",
      "VUAA",
    ].includes(rawTicker.split(".")[0])
      ? "etf"
      : "stock";
    let sentiment: "bullish" | "neutral" | "bearish" = "neutral";
    let trendLabel = "Neutrální konsolidace";

    if (chartRes.ok) {
      const chartData = await chartRes.json();
      const result = chartData?.chart?.result?.[0];
      const meta = result?.meta;
      const quote = result?.indicators?.quote?.[0];

      if (meta?.regularMarketPrice) {
        currentPrice = Number(Number(meta.regularMarketPrice).toFixed(2));
      }
      if (typeof meta?.regularMarketTime === "number") {
        priceTimestamp = meta.regularMarketTime;
      }
      if (meta?.currency) {
        const marketCurrency = String(meta.currency).toUpperCase();
        currency = marketCurrency === "GBP" && yahooSymbol.endsWith(".L") ? "GBX" : marketCurrency;
      }
      if (String(meta?.instrumentType || "").toUpperCase() === "ETF") {
        assetType = "etf";
      }

      const closes: number[] = (quote?.close ?? []).filter(
        (v: unknown): v is number => typeof v === "number" && !Number.isNaN(v)
      );
      const highs: number[] = (quote?.high ?? []).filter(
        (v: unknown): v is number => typeof v === "number" && !Number.isNaN(v)
      );
      const lows: number[] = (quote?.low ?? []).filter(
        (v: unknown): v is number => typeof v === "number" && !Number.isNaN(v)
      );

      if (highs.length > 0) monthHigh = Number(Math.max(...highs).toFixed(2));
      if (lows.length > 0) monthLow = Number(Math.min(...lows).toFixed(2));

      if (closes.length >= 5 && currentPrice !== null) {
        const firstClose = closes[0];
        const changeMonthPct = ((currentPrice - firstClose) / firstClose) * 100;
        if (changeMonthPct > 4) {
          sentiment = "bullish";
          trendLabel = `Rostoucí trend (+${changeMonthPct.toFixed(1)} % za 30 dní)`;
        } else if (changeMonthPct < -4) {
          sentiment = "bearish";
          trendLabel = `Klesající momentum (${changeMonthPct.toFixed(1)} % za 30 dní)`;
        } else {
          sentiment = "neutral";
          trendLabel = `Boční pohyb (${changeMonthPct >= 0 ? "+" : ""}${changeMonthPct.toFixed(1)} % za 30 dní)`;
        }
      }
    }

    let companyName = rawTicker;
    let headlines: { title: string; publisher: string }[] = [];

    if (searchRes?.ok) {
      const searchData = await searchRes.json();
      const firstQuote = searchData?.quotes?.[0];
      if (firstQuote?.shortname || firstQuote?.longname) {
        companyName = String(firstQuote.shortname || firstQuote.longname);
      }
      if (String(firstQuote?.quoteType || "").toUpperCase() === "ETF") {
        assetType = "etf";
      }
      headlines = (searchData?.news ?? []).slice(0, 3).map((n: Record<string, unknown>) => ({
        title: String(n.title ?? ""),
        publisher: String(n.publisher ?? "Tržní zprávy"),
      }));
    }

    return NextResponse.json({
      ticker: rawTicker,
      companyName,
      assetType,
      currency,
      currentPrice,
      priceTimestamp,
      monthHigh,
      monthLow,
      sentiment,
      trendLabel,
      headlines,
      fxDate: cnb.date,
      fxRates: cnb.rates,
    });
  } catch {
    return NextResponse.json({
      ticker: rawTicker,
      companyName: rawTicker,
      assetType: "stock",
      currency: "USD",
      currentPrice: null,
      priceTimestamp: null,
      monthHigh: null,
      monthLow: null,
      sentiment: "neutral",
      trendLabel: "Offline — zadej úroveň ručně",
      headlines: [],
      fxDate: cnb.date,
      fxRates: cnb.rates,
    });
  }
}
