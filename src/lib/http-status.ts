export const catalogHttpStatus = {
  "/401": 401,
  "/404": 404,
  "/429": 429,
  "/500": 500,
  "/502": 502,
  "/503": 503,
} as const;

export type CatalogStatusPath = keyof typeof catalogHttpStatus;

export function statusForPath(pathname: string) {
  return catalogHttpStatus[pathname as CatalogStatusPath];
}
