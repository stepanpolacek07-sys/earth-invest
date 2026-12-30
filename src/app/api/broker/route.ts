import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!process.env.APP_PASSWORD) {
    return NextResponse.json(
      { error: "Před načítáním údajů z brokera nastavte ochranu aplikace pomocí APP_PASSWORD." },
      { status: 503 }
    );
  }

  const apiKey = process.env.T212_API_KEY;
  const apiSecret = process.env.T212_API_SECRET;
  if (!apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Na serveru chybí T212_API_KEY nebo T212_API_SECRET." },
      { status: 503 }
    );
  }

  const configuredEnvironment = process.env.T212_ENV ?? "demo";
  if (configuredEnvironment !== "demo" && configuredEnvironment !== "live") {
    return NextResponse.json(
      { error: "T212_ENV musí být nastaveno na demo nebo live." },
      { status: 503 }
    );
  }
  const environment = configuredEnvironment;
  const baseUrl = environment === "live"
    ? "https://live.trading212.com/api/v0"
    : "https://demo.trading212.com/api/v0";
  const authorization = `Basic ${Buffer.from(`${apiKey}:${apiSecret}`).toString("base64")}`;

  const fetchJson = async (path: string) => {
    const response = await fetch(`${baseUrl}${path}`, {
      headers: { Authorization: authorization, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      throw new Error(`Trading 212 odmítlo požadavek (${response.status}). Ověř API klíč, oprávnění a prostředí.`);
    }
    return response.json();
  };

  try {
    const [account, portfolio, orders] = await Promise.all([
      fetchJson("/equity/account/info"),
      fetchJson("/equity/portfolio"),
      fetchJson("/equity/history/orders"),
    ]);

    return NextResponse.json({
      environment,
      fetchedAt: new Date().toISOString(),
      account,
      portfolio,
      orders,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Nepodařilo se načíst účet Trading 212.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
