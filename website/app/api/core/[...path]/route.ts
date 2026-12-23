import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const allowed = new Set([
  'GET auth/csrf', 'POST auth/register', 'POST auth/login',
  'POST auth/logout', 'GET me', 'PATCH me',
]);

async function forward(req: NextRequest, context: {params: Promise<{path: string[]}>}) {
  const {path} = await context.params;
  const endpoint = path.join('/');
  if (!allowed.has(req.method + ' ' + endpoint)) {
    return Response.json({message: 'Not found.'}, {status: 404});
  }
  const headers = new Headers();
  for (const name of ['cookie', 'content-type', 'x-csrf-token']) {
    const value = req.headers.get(name);
    if (value) headers.set(name, value);
  }
  const body = req.method === 'GET' ? undefined : await req.text();
  if (body && new TextEncoder().encode(body).length > 16_384) {
    return Response.json({message: 'Request too large.'}, {status: 413});
  }
  try {
    const upstream = await fetch(
      (process.env.BACKEND_URL || 'http://localhost:8080') + '/api/v1/' + endpoint,
      {method: req.method, headers, body, cache: 'no-store', redirect: 'manual',
       signal: AbortSignal.timeout(10000)}
    );
    const outgoing = new Headers({'Cache-Control': 'no-store'});
    const contentType = upstream.headers.get('content-type');
    if (contentType) outgoing.set('content-type', contentType);
    for (const cookie of upstream.headers.getSetCookie()) outgoing.append('set-cookie', cookie);
    return new Response(upstream.status === 204 ? null : await upstream.arrayBuffer(),
      {status: upstream.status, headers: outgoing});
  } catch {
    return Response.json({message: 'The service is temporarily unavailable.'}, {status: 503});
  }
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
