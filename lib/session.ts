import { getAuth } from "./auth";

export async function userIdOf(request: Request) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  return session?.user.id;
}
