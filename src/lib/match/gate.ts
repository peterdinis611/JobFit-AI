const DEFAULT_MATCH_CONCURRENCY = 6;
const DEFAULT_MATCH_SLOT_WAIT_MS = 8_000;

export const MATCH_BUSY_MESSAGE =
  "The comparison queue is full. Retry in a few seconds.";

type Waiter = {
  resolve: () => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
};

const globalForMatchGate = globalThis as typeof globalThis & {
  jobfitMatchActive?: number;
  jobfitMatchWaiters?: Waiter[];
};

function concurrency() {
  const value = Number(process.env.MATCH_CONCURRENCY);
  if (!Number.isFinite(value)) return DEFAULT_MATCH_CONCURRENCY;
  return Math.min(16, Math.max(1, Math.floor(value)));
}

function slotWaitMs() {
  const value = Number(process.env.MATCH_SLOT_WAIT_MS);
  if (!Number.isFinite(value)) return DEFAULT_MATCH_SLOT_WAIT_MS;
  return Math.min(20_000, Math.max(50, Math.floor(value)));
}

function waiters() {
  if (!globalForMatchGate.jobfitMatchWaiters) {
    globalForMatchGate.jobfitMatchWaiters = [];
  }
  return globalForMatchGate.jobfitMatchWaiters;
}

export class MatchBusyError extends Error {
  retryAfter: number;

  constructor(retryAfter = Math.ceil(slotWaitMs() / 1000)) {
    super(MATCH_BUSY_MESSAGE);
    this.name = "MatchBusyError";
    this.retryAfter = retryAfter;
  }
}

function acquireSlot() {
  const active = globalForMatchGate.jobfitMatchActive ?? 0;
  if (active < concurrency()) {
    globalForMatchGate.jobfitMatchActive = active + 1;
    return Promise.resolve();
  }

  return new Promise<void>((resolve, reject) => {
    const waiter: Waiter = {
      resolve: () => {
        clearTimeout(waiter.timer);
        resolve();
      },
      reject,
      timer: setTimeout(() => {
        const queue = waiters();
        const index = queue.indexOf(waiter);
        if (index >= 0) queue.splice(index, 1);
        reject(new MatchBusyError());
      }, slotWaitMs()),
    };
    waiters().push(waiter);
  });
}

function releaseSlot() {
  const next = waiters().shift();
  if (next) {
    next.resolve();
    return;
  }
  globalForMatchGate.jobfitMatchActive = Math.max(
    0,
    (globalForMatchGate.jobfitMatchActive ?? 1) - 1,
  );
}

export async function withMatchSlot<T>(run: () => Promise<T>): Promise<T> {
  await acquireSlot();
  try {
    return await run();
  } finally {
    releaseSlot();
  }
}

export function resetMatchGate() {
  for (const waiter of waiters()) {
    clearTimeout(waiter.timer);
    waiter.reject(new MatchBusyError());
  }
  globalForMatchGate.jobfitMatchWaiters = [];
  globalForMatchGate.jobfitMatchActive = 0;
}
