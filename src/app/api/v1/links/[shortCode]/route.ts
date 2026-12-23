import { prisma } from "@/src/lib/prisma";
import { errorResponse } from "@/src/lib/http";
import { verifyManagementToken } from "@/src/lib/links";

export async function DELETE(request: Request, { params }: { params: Promise<{ shortCode: string }> }) {
  const { shortCode } = await params;
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return errorResponse("A management token is required.", 401);
  const link = await prisma.link.findUnique({ where: { shortCode } });
  if (!link || !verifyManagementToken(token, link.managementTokenHash)) return errorResponse("Invalid management token.", 401);
  await prisma.link.update({ where: { id: link.id }, data: { disabledAt: new Date() } });
  return new Response(null, { status: 204 });
}
