import { json, getUserEmail, isAdmin, type Env } from '../_util';

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const email = getUserEmail(context.request);
  return json({ email, isAdmin: isAdmin(email, context.env) });
};
