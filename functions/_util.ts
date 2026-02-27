export type Env = {
  DB: D1Database;
  ADMIN_EMAILS?: string;
};

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export function getUserEmail(request: Request): string | null {
  // Cloudflare Access commonly injects this header when a user is authenticated.
  // (Access itself enforces authentication for the protected paths.)
  const h = request.headers;
  return (
    h.get('Cf-Access-Authenticated-User-Email') ||
    h.get('cf-access-authenticated-user-email') ||
    null
  );
}

export function isAdmin(email: string | null, env: Env): boolean {
  if (!email) return false;
  const list = (env.ADMIN_EMAILS || '')
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}

export function badRequest(message: string) {
  return json({ error: message }, 400);
}

export function unauthorized(message = 'Unauthorized') {
  return json({ error: message }, 401);
}

export function forbidden(message = 'Forbidden') {
  return json({ error: message }, 403);
}

export function ok() {
  return json({ ok: true });
}

export function validSlug(slug: string) {
  return /^[a-z0-9-]{1,80}$/.test(slug);
}
