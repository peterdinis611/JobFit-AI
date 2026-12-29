export function hasAmbiguousRequestFraming(headers: Headers) {
  const transferEncoding = headers.get("transfer-encoding")?.trim() ?? "";
  const contentLength = headers.get("content-length")?.trim() ?? "";

  if (transferEncoding && contentLength) return true;
  if (contentLength.includes(",")) return true;
  if (transferEncoding.includes(",")) return true;
  if (transferEncoding && !/^chunked$/i.test(transferEncoding)) return true;
  return false;
}
