
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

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
      `${BACKEND_URL.replace(/\/+$/, "")}/${path
        .map((segment) => encodeURIComponent(segment))
        .join("/")}`,
    );

    targetUrl.search = request.nextUrl.search;

    // Forward only the headers required by the backend.
    const headers = new Headers();

    const allowedHeaders = [
      "accept",
      "content-type",
      "authorization",
      "cookie",
    ];

    for (const name of allowedHeaders) {
      const value = request.headers.get(name);

      if (value) {
        headers.set(name, value);
      }
    }

    // Always bypass ngrok's browser warning.
    headers.set("ngrok-skip-browser-warning", "true");

    const method = request.method;

    const response = await fetch(targetUrl, {
      method,
      headers,
      body:
        method === "GET" ||
        method === "HEAD" ||
        method === "OPTIONS"
          ? undefined
          : await request.arrayBuffer(),
      cache: "no-store",
      redirect: "manual",
    });

    // Detect ngrok interstitial responses.
    const ngrokError = response.headers.get("ngrok-error-code");

    if (ngrokError) {
      console.error("[NGROK PROXY ERROR]", {
        code: ngrokError,
        status: response.status,
        url: targetUrl.toString(),
      });

      return NextResponse.json(
        {
          message: "The backend returned an ngrok warning page.",
          code: ngrokError,
        },
        {
          status: 502,
          headers: {
            "Cache-Control": "private, no-store",
          },
        },
      );
    }

    const responseHeaders = new Headers();

    // Preserve important backend response headers.
    const headersToForward = [
      "content-type",
      "content-disposition",
      "content-length",
      "location",
    ];

    for (const name of headersToForward) {
      const value = response.headers.get(name);

      if (value) {
        responseHeaders.set(name, value);
      }
    }

    // Never cache API responses on Vercel or the browser.
    responseHeaders.set(
      "Cache-Control",
      "private, no-store, no-cache, must-revalidate",
    );

    // Preserve refresh cookies on the Vercel domain.
    const setCookies = response.headers.getSetCookie?.() ?? [];

    for (const cookie of setCookies) {
      responseHeaders.append(
        "Set-Cookie",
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
      {
        message: "Unable to connect to the backend API.",
      },
      {
        status: 502,
        headers: {
          "Cache-Control": "private, no-store",
        },
      },
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
export const HEAD = proxyRequest;
