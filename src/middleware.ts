import { NextRequest, NextResponse } from "next/server";

export function middleware(req: NextRequest) {
  const password = process.env.APP_PASSWORD;
  if (!password) {
    return NextResponse.next();
  }

  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.startsWith("Basic ")) {
    try {
      const decoded = atob(authHeader.slice(6));
      const colonIdx = decoded.indexOf(":");
      const providedPass = colonIdx !== -1 ? decoded.slice(colonIdx + 1) : "";
      if (providedPass === password) {
        return NextResponse.next();
      }
    } catch {}
  }

  return new NextResponse("Přístup uzamčen. Zadej heslo pro Earth Invest.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Earth Invest"',
    },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
