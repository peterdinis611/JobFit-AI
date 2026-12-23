export function requirePrincipal(ctx: {
  session: { auth: { current?: { principalId?: string; principalType?: string } | null } };
}) {
  const principal = ctx.session.auth.current;
  const id = principal?.principalId;
  if (!id || principal?.principalType !== "user") {
    throw new Error("A signed-in user is required to read resume data.");
  }
  return id;
}
