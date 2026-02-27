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
  if (!Number.isFinite(id) || id <= 0) return badRequest('Invalid id.');

  await context.env.DB
    .prepare('DELETE FROM comments WHERE id = ?1')
    .bind(id)
    .run();

  return ok();
};
