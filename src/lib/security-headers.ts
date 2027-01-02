function isDevRuntime() {
  return process.env.NODE_ENV === "development";
}

function supabaseConnectSrc() {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
  if (!raw) return "";
  try {
    return ` ${new URL(raw).origin}`;
  } catch {
    return "";
  }
}

export function contentSecurityPolicy(
  nonce?: string,
  options?: { inlineStyles?: boolean },
) {
  const scriptSrc = [
    "'self'",
    nonce ? `'nonce-${nonce}'` : "",
    nonce ? "'strict-dynamic'" : "",
    "'wasm-unsafe-eval'",
    isDevRuntime() ? "'unsafe-eval'" : "",
  ];

  const styleSrc = options?.inlineStyles || isDevRuntime()
    ? ["'self'", "'unsafe-inline'"]
    : nonce
      ? ["'self'", `'nonce-${nonce}'`]
      : ["'self'"];

  return [
    "default-src 'self'",
    `script-src ${scriptSrc.filter(Boolean).join(" ")}`,
    `style-src ${styleSrc.filter(Boolean).join(" ")}`,
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "worker-src 'self' blob:",
    "child-src 'self' blob:",
    "frame-src 'self' blob:",
    `connect-src 'self' blob:${supabaseConnectSrc()}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    isDevRuntime() ? "" : "upgrade-insecure-requests",
  ]
    .filter(Boolean)
    .join("; ");
}

export function securityHeaders(nonce?: string) {
  const headers = [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(nonce) },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "X-DNS-Prefetch-Control", value: "off" },
  ];

  if (!isDevRuntime()) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=63072000; includeSubDomains; preload",
    });
  }

  return headers;
}

export function staticSecurityHeaders() {
  return securityHeaders().filter((header) => header.key !== "Content-Security-Policy");
}
