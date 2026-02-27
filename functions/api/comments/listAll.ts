import { forbidden, getUserEmail, isAdmin, json, type Env } from '../../_util';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const email = getUserEmail(context.request);
  if (!isAdmin(email, context.env)) return forbidden('Admin access required.');

  const stmt = context.env.DB
    .prepare('SELECT id, memorial, author_email, body, created_at FROM comments ORDER BY id DESC LIMIT 500');

  const { results } = await stmt.all();

  return json({ comments: results || [] });
};
