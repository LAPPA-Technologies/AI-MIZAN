import { NextResponse, type NextRequest } from "next/server";

// /fr/... and /en/... show the same pages as the plain (Arabic) addresses, in
// French or English. The page reads the language from the x-url-locale header;
// the cookie keeps that language when the visitor follows a link.
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const [, locale, ...rest] = url.pathname.split("/");
  // Admin and API routes have one address only.
  if (rest[0] === "admin" || rest[0] === "api") return NextResponse.next();

  url.pathname = `/${rest.join("/")}`;
  const headers = new Headers(request.headers);
  headers.set("x-url-locale", locale);
  const response = NextResponse.rewrite(url, { request: { headers } });
  response.cookies.set("locale", locale, { path: "/", maxAge: 31536000, sameSite: "lax" });
  return response;
}

export const config = { matcher: ["/(fr|en)", "/(fr|en)/:path*"] };
