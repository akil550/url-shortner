import { prisma } from "@/src/lib/prisma";
import { isActiveLink } from "@/src/lib/links";

export async function GET(request: Request, { params }: { params: Promise<{ shortCode: string }> }) {
  const { shortCode } = await params;
  const link = await prisma.link.findUnique({ where: { shortCode } });
  if (!link) return new Response("Short link not found", { status: 404 });
  if (!isActiveLink(link)) return new Response("Short link expired or disabled", { status: 410 });
  await prisma.link.update({ where: { id: link.id }, data: { clickCount: { increment: 1 }, lastClickedAt: new Date() } });
  return Response.redirect(link.destinationUrl, 302);
}
