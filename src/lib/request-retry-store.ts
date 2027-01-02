export type RequestRetryPrompt = {
  title: string;
  description: string;
  retryLabel: string;
  pending: boolean;
  dismissible: boolean;
  retry: () => void;
  dismiss?: () => void;
};

type Listener = () => void;

let prompt: RequestRetryPrompt | null = null;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((listener) => {
    listener();
  });
}

export function subscribeRequestRetry(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getRequestRetryPrompt() {
  return prompt;
}

export function getServerRequestRetryPrompt() {
  return null;
}

export function showRequestRetry(next: RequestRetryPrompt) {
  prompt = next;
  emit();
}

export function updateRequestRetry(patch: Partial<RequestRetryPrompt>) {
  if (!prompt) return;
  prompt = { ...prompt, ...patch };
  emit();
}

export function hideRequestRetry() {
  if (!prompt) return;
  prompt = null;
  emit();
}
