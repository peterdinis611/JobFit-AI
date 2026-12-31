import { createServerClient } from "@supabase/ssr";
import { type AuthFn, UnauthenticatedError, localDev, vercelOidc } from "eve/channels/auth";
import { eveChannel } from "eve/channels/eve";

function cookieJar(request: Request) {
  const header = request.headers.get("cookie") ?? "";
  return header
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const index = part.indexOf("=");
      if (index === -1) return { name: part, value: "" };
      return { name: part.slice(0, index), value: part.slice(index + 1) };
    });
}

const supabaseSession: AuthFn<Request> = async (request) => {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    "";
  if (!url || !key) return null;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => cookieJar(request),
      setAll: () => undefined,
    },
  });
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    if (request.headers.get("origin")) {
      throw new UnauthenticatedError({
        code: "authentication_required",
        message: "Sign in to continue.",
      });
    }
    return null;
  }
  return {
    authenticator: "supabase",
    principalId: data.user.id,
    principalType: "user",
    attributes: {},
  };
};

export default eveChannel({
  auth: [supabaseSession, vercelOidc(), localDev()],
});
