import { prisma } from "@/src/lib/prisma";

export async function GET() {
  try { await prisma.$queryRaw`SELECT 1`; return Response.json({ status: "ok", database: "ok" }); }
  catch { return Response.json({ status: "degraded", database: "unavailable" }, { status: 503 }); }
}
