import { badRequest, forbidden, getUserEmail, json, type Env, validSlug } from '../../_util';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const email = getUserEmail(context.request);
  if (!email) return forbidden('Access login required.');

  const url = new URL(context.request.url);
  const memorial = (url.searchParams.get('memorial') || '').trim().toLowerCase();

  if (!validSlug(memorial)) return badRequest('Invalid memorial slug.');

  const stmt = context.env.DB
    .prepare('SELECT id, memorial, author_email, body, created_at FROM comments WHERE memorial = ?1 ORDER BY id DESC LIMIT 200')
    .bind(memorial);

  const { results } = await stmt.all();

  return json({ comments: results || [] });
};
