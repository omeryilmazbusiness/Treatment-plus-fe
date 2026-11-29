import { NextResponse, type NextRequest } from "next/server";

import { getRuntime } from "@/bootstrap";

async function proxyViz(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await context.params;
    const subPath = (path ?? []).join("/");
    const runtime = getRuntime();
    const search = request.nextUrl.search || "";
    const targetUrl = `${runtime.config.api.url}/v1/viz/${subPath}${search}`;

    const upstream = await fetch(targetUrl, {
      method: request.method,
      cache: "no-store",
    });

    const headers = new Headers();
    const contentType = upstream.headers.get("content-type");
    if (contentType) headers.set("Content-Type", contentType);
    const cacheControl = upstream.headers.get("cache-control");
    if (cacheControl) headers.set("Cache-Control", cacheControl);

    if (request.method === "HEAD") {
      return new NextResponse(null, { status: upstream.status, headers });
    }

    const body = await upstream.arrayBuffer();
    return new NextResponse(body, {
      status: upstream.status,
      headers,
    });
  } catch {
    return new NextResponse("Viz service unavailable", { status: 502 });
  }
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyViz(request, context);
}

export async function HEAD(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyViz(request, context);
}

