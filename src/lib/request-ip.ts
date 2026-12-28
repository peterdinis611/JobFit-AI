function firstAddress(value: string | null) {
  const first = value?.split(",")[0]?.trim() ?? "";
  return first ? first.slice(0, 128) : "";
}

function trustForwardedHeaders() {
  return process.env.VERCEL === "1" || process.env.TRUST_PROXY === "1";
}

export function clientIp(headerStore: Headers) {
  if (!trustForwardedHeaders()) {
    return "unknown";
  }

  const vercelForwarded = firstAddress(headerStore.get("x-vercel-forwarded-for"));
  if (vercelForwarded) return vercelForwarded;

  const forwarded = firstAddress(headerStore.get("x-forwarded-for"));
  if (forwarded) return forwarded;

  const realIp = headerStore.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 128);

  return "unknown";
}
