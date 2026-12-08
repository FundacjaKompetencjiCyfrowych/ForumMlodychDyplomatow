import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

type WebhookPayload = { _type?: string; slug?: string | null };

export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return new Response("Missing SANITY_REVALIDATE_SECRET", { status: 500 });
  }

  try {
    const { isValidSignature, body } = await parseBody<WebhookPayload>(
      req,
      secret,
      true // wait for Sanity's CDN to propagate before we refetch
    );

    if (!isValidSignature) {
      return new Response("Invalid signature", { status: 401 });
    }
    if (!body?._type) {
      return new Response("Bad Request", { status: 400 });
    }

    const tags = [body._type, body.slug && `${body._type}:${body.slug}`].filter((t): t is string =>
      Boolean(t)
    );

    // Next 16: revalidateTag(tag, "max"). Next 15: revalidateTag(tag).
    for (const tag of tags) revalidateTag(tag, "max");

    return NextResponse.json({ revalidated: tags });
  } catch (err) {
    console.error(err);
    return new Response("Internal error", { status: 500 });
  }
}
