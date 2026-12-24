import { unstable_rethrow } from "next/navigation";

export function textResponse(
  body: string,
  status: number,
  headers?: HeadersInit,
) {
  return new Response(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
      ...headers,
    },
  });
}

export async function withApiErrors(
  label: string,
  handler: () => Promise<Response>,
) {
  try {
    return await handler();
  } catch (error) {
    unstable_rethrow(error);
    console.error(label, error);
    return textResponse("The file could not be prepared. Try again.", 500);
  }
}
