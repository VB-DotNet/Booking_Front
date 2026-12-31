
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const BACKEND_URL =
  process.env.BACKEND_API_URL ??
  "https://baking-visible-agency.ngrok-free.dev/booking/api";

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  try {
    const { path } = await context.params;

    const targetUrl = new URL(
      `${BACKEND_URL.replace(/\/+$/, "")}/${path.join("/")}`,
    );

    targetUrl.search = request.nextUrl.search;

    const headers = new Headers();

    const allowedHeaders = [
      "accept",
      "content-type",
      "authorization",
      "cookie",
    ];

    for (const name of allowedHeaders) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }

    // Bypass the ngrok browser warning.
    headers.set("ngrok-skip-browser-warning", "true");

    const method = request.method;

    const response = await fetch(targetUrl, {
      method,
      headers,
      body:
        method === "GET" || method === "HEAD"
          ? undefined
          : await request.arrayBuffer(),
      cache: "no-store",
      redirect: "manual",
    });

    const responseHeaders = new Headers();

    const contentType = response.headers.get("content-type");
    if (contentType) {
      responseHeaders.set("content-type", contentType);
    }

    const cacheControl = response.headers.get("cache-control");
    if (cacheControl) {
      responseHeaders.set("cache-control", cacheControl);
    }

    // Keep refresh cookies on the Vercel domain.
    const setCookies = response.headers.getSetCookie?.() ?? [];

    for (const cookie of setCookies) {
      responseHeaders.append(
        "set-cookie",
        cookie.replace(/;\s*Domain=[^;]*/gi, ""),
      );
    }

    return new NextResponse(response.body, {
      status: response.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("[API PROXY ERROR]", error);

    return NextResponse.json(
      { message: "Unable to connect to the backend API." },
      { status: 502 },
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
