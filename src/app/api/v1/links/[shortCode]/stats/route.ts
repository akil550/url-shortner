import { prisma } from "@/src/lib/prisma";
import { errorResponse } from "@/src/lib/http";
import { verifyManagementToken } from "@/src/lib/links";

export async function GET(request: Request, { params }: { params: Promise<{ shortCode: string }> }) {
  const { shortCode } = await params;
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return errorResponse("A management token is required.", 401);
  const link = await prisma.link.findUnique({ where: { shortCode } });
  if (!link || !verifyManagementToken(token, link.managementTokenHash)) return errorResponse("Invalid management token.", 401);
  return Response.json({ shortCode: link.shortCode, clickCount: Number(link.clickCount), createdAt: link.createdAt, expiresAt: link.expiresAt, lastClickedAt: link.lastClickedAt, disabledAt: link.disabledAt });
}
