import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Trava de login do Floredo (casa) — Basic Auth fail-closed.
// Sem FLOREDO_USER/FLOREDO_PASSWORD configurados, ninguém entra (503).
// Com as variáveis, exige usuário/senha (401). Senha nunca vai no código.
// Exceção: /api/alexa (a Alexa não manda Basic Auth) — essa rota tem trava
// própria: ALEXA_SKILL_ID + timestamp anti-replay.
export function middleware(request: NextRequest) {
  const user = process.env.FLOREDO_USER;
  const password = process.env.FLOREDO_PASSWORD;

  if (!user || !password) {
    return new NextResponse("Acesso restrito", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    });
  }

  const auth = request.headers.get("authorization") || "";
  const [scheme, encoded] = auth.split(" ");
  let ok = false;
  if (scheme === "Basic" && encoded) {
    try {
      const decoded = atob(encoded);
      const sep = decoded.indexOf(":");
      if (sep >= 0) {
        ok = decoded.slice(0, sep) === user && decoded.slice(sep + 1) === password;
      }
    } catch {
      ok = false;
    }
  }

  if (!ok) {
    return new NextResponse("Acesso restrito", {
      status: 401,
      headers: {
        "WWW-Authenticate": 'Basic realm="Floredo", charset="UTF-8"',
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    });
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/((?!api/alexa|_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|floredo-icon.svg|icon$).*)"],
};
