import { badRequest, forbidden, getUserEmail, isAdmin, ok, type Env } from '../../_util';

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const email = getUserEmail(context.request);
  if (!isAdmin(email, context.env)) return forbidden('Admin access required.');

  let payload: any;
  try {
    payload = await context.request.json();
  } catch {
    return badRequest('Invalid JSON.');
  }

  const id = Number(payload?.id);
  const body = String(payload?.body || '').trim();

  if (!Number.isFinite(id) || id <= 0) return badRequest('Invalid id.');
  if (body.length < 3) return badRequest('Comment too short.');
  if (body.length > 2000) return badRequest('Comment too long.');

  await context.env.DB
    .prepare('UPDATE comments SET body = ?1 WHERE id = ?2')
    .bind(body, id)
    .run();

  return ok();
};
