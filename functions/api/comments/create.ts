import { badRequest, forbidden, getUserEmail, isAdmin, json, type Env, validSlug } from '../../_util';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const email = getUserEmail(context.request);
  if (!email) return forbidden('Access login required.');

  let payload: any;
  try {
    payload = await context.request.json();
  } catch {
    return badRequest('Invalid JSON.');
  }

  const memorial = String(payload?.memorial || '').trim().toLowerCase();
  const body = String(payload?.body || '').trim();

  if (!validSlug(memorial)) return badRequest('Invalid memorial slug.');
  if (body.length < 3) return badRequest('Comment too short.');
  if (body.length > 2000) return badRequest('Comment too long.');

  // Optional: block admins from accidentally posting as "admin".
  const authorEmail = email.toLowerCase();

  const stmt = context.env.DB
    .prepare('INSERT INTO comments (memorial, author_email, body) VALUES (?1, ?2, ?3)')
    .bind(memorial, authorEmail, body);

  const result = await stmt.run();

  return json({ ok: true, id: result.meta.last_row_id, author_email: authorEmail });
};
