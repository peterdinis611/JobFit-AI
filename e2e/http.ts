export const smokeBaseUrl = process.env.TEST_BASE_URL ?? "http://localhost:3000";

export async function smokeFetch(path: string, init?: RequestInit) {
  return fetch(`${smokeBaseUrl}${path}`, {
    redirect: "manual",
    ...init,
  });
}

export async function readBody(response: Response) {
  return response.text();
}

export async function assertServerUp() {
  try {
    const response = await smokeFetch("/");
    if (response.status > 0) return;
  } catch {
    // The smoke suite needs a live app. Unit tests stay offline.
  }
  throw new Error(
    `Smoke tests need the app at ${smokeBaseUrl}. Start it with npm run dev, then retry npm run test:smoke.`,
  );
}
