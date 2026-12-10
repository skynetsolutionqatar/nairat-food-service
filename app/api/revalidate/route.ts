import { revalidateTag } from 'next/cache';
import { type NextRequest, NextResponse } from 'next/server';
import { parseBody } from 'next-sanity/webhook';
import crypto from 'node:crypto';
import { getTagsForDocument } from '@/lib/revalidationTags';

interface WebhookPayload {
  _type?: string;
  category?: string;
  tags?: string[];
}

function timingSafeMatch(a: string | null, b: string): boolean {
  if (!a) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.SANITY_REVALIDATE_SECRET;
    if (!secret || secret.trim() === '') {
      console.error('⚠️ [Revalidate] SANITY_REVALIDATE_SECRET is unconfigured on server.');
      return new Response('Revalidation secret is not configured on server', { status: 500 });
    }

    const hasSignature = Boolean(req.headers.get('sanity-webhook-signature'));

    let body: WebhookPayload | null = null;

    if (hasSignature) {
      const { isValidSignature, body: parsedBody } = await parseBody<WebhookPayload>(
        req,
        secret
      );
      if (!isValidSignature) {
        return new Response('Invalid signature', { status: 401 });
      }
      body = parsedBody;
    } else {
      // Direct call (manual revalidation or developer test)
      const tokenHeader = req.headers.get('x-revalidate-secret');
      if (!timingSafeMatch(tokenHeader, secret)) {
        return new Response('Unauthorized', { status: 401 });
      }
      try {
        body = (await req.json()) as WebhookPayload;
      } catch {
        body = null;
      }
    }

    const revalidatedTags: string[] = [];

    const triggerTag = (tag: string) => {
      // Webhooks cannot call updateTag; expire: 0 makes the next visit fetch fresh content.
      revalidateTag(tag, { expire: 0 });
      if (!revalidatedTags.includes(tag)) {
        revalidatedTags.push(tag);
      }
    };

    getTagsForDocument(body).forEach(triggerTag);

    if (Array.isArray(body?.tags)) {
      for (const tag of body.tags) {
        triggerTag(tag);
      }
    }

    return NextResponse.json({
      revalidated: true,
      tags: revalidatedTags,
      timestamp: Date.now(),
    });
  } catch (err) {
    console.error('❌ Failed to process cache revalidation:', err);
    return new Response('Internal Server Error', { status: 500 });
  }
}
