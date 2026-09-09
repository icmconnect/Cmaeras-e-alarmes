export class CircuitBreaker {
  failureThreshold: number;
  cooldownTime: number;
  timeout: number;
  failures: number;
  state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  nextAttemptAt: number;

  constructor({ failureThreshold = 5, cooldownTime = 30000, timeout = 8000 } = {}) {
    this.failureThreshold = failureThreshold;
    this.cooldownTime = cooldownTime;
    this.timeout = timeout;
    this.failures = 0;
    this.state = 'CLOSED';
    this.nextAttemptAt = 0;
  }

  isOpen() {
    if (this.state === 'OPEN') {
      if (Date.now() >= this.nextAttemptAt) {
        this.state = 'HALF_OPEN';
        return false;
      }
      return true;
    }
    return false;
  }

  async call(fn: (signal: AbortSignal) => Promise<any>) {
    if (this.isOpen()) {
      throw new Error('Circuit Breaker is OPEN. Request blocked.');
    }

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), this.timeout);

    try {
      const result = await fn(controller.signal);
      this.onSuccess();
      return result;
    } catch (error: any) {
      this.onFailure(error);
      throw error;
    } finally {
      clearTimeout(id);
    }
  }

  onSuccess() {
    this.failures = 0;
    this.state = 'CLOSED';
  }

  onFailure(error: any) {
    if (error.name === 'AbortError' || error.status >= 500) {
      this.failures++;
      if (this.failures >= this.failureThreshold && this.state !== 'OPEN') {
        this.state = 'OPEN';
        this.nextAttemptAt = Date.now() + this.cooldownTime;
      }
    }
  }
}
