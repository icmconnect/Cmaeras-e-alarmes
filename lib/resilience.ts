export function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function isRetriable(err: any) {
  return err.httpStatus === 429 || err.httpStatus >= 500 || err.code === 'ECONNRESET' || err.code === 'ETIMEDOUT';
}

export async function withExponentialBackoff(fn: (attempt: number) => Promise<any>, { retries = 4, base = 500, max = 10000 } = {}) {
  let delay = base;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn(attempt);
    } catch (err: any) {
      if (attempt === retries || !isRetriable(err)) throw err;
      await sleep(delay + Math.random() * 200);
      delay = Math.min(delay * 2, max);
    }
  }
}
