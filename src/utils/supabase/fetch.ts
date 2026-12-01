// Never cache database/auth responses. A lost response is not a successful booking.
export const freshFetch: typeof fetch = async (input, init) => {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const upstream = init?.signal;
  if (upstream?.aborted) controller.abort();
  upstream?.addEventListener("abort", abort, { once: true });
  const timeout = setTimeout(abort, 15_000);
  try {
    return await fetch(input, { ...init, cache: "no-store", signal: controller.signal });
  } finally {
    clearTimeout(timeout);
    upstream?.removeEventListener("abort", abort);
  }
};
