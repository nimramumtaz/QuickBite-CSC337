import type { NextRequest } from "next/server";
export const dynamic = "force-dynamic";
async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const base = process.env.API_URL ?? "http://localhost:4000";
  try {
    const response = await fetch(base + "/api/v1/" + path.map(encodeURIComponent).join("/") + request.nextUrl.search, {
      method: request.method, cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: request.method === "GET" ? undefined : await request.text()
    });
    return new Response(await response.text(), { status: response.status, headers: { "Content-Type": "application/json" } });
  } catch {
    return Response.json({ error: { message: "The API is waking up. Please try again." } }, { status: 503 });
  }
}
export const GET = proxy;
export const POST = proxy;
