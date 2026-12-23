import { z } from "zod";
import { createLink, parseExpiry } from "@/src/lib/links";
import { appUrl, errorResponse, getClientIp } from "@/src/lib/http";
import { rateLimit } from "@/src/lib/rate-limit";

const createSchema = z.object({
  url: z.string().url().max(2048),
  expiry: z.enum(["never", "1h", "1d", "7d", "30d"]).optional().default("never"),
});

export async function POST(request: Request) {
  const limit = await rateLimit(`create:${getClientIp(request)}`);
  if (!limit.allowed) return errorResponse("Too many link creations. Try again later.", 429);
  let body: unknown;
  try { body = await request.json(); } catch { return errorResponse("Request body must be valid JSON.", 400); }
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return errorResponse("Provide a valid http(s) URL of at most 2048 characters.", 400);
  const protocol = new URL(parsed.data.url).protocol;
  if (protocol !== "http:" && protocol !== "https:") return errorResponse("Only http and https URLs are supported.", 400);
  try {
    const expiresAt = parseExpiry(parsed.data.expiry);
    const { link, managementToken } = await createLink(parsed.data.url, expiresAt);
    return Response.json({ shortUrl: `${appUrl(request)}/${link.shortCode}`, shortCode: link.shortCode, expiresAt: link.expiresAt, managementToken }, { status: 201 });
  } catch { return errorResponse("Unable to create link.", 500); }
}
