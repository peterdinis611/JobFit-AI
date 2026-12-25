export function looksLikePdf(bytes: Uint8Array) {
  const head = new TextDecoder("latin1").decode(bytes.slice(0, 1024));
  return head.includes("%PDF");
}

export function assertSafeUserId(userId: string) {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(userId)) {
    throw new Error("Invalid user.");
  }
}
