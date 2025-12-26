import { logger } from './logger';
import { circuitBreakerState } from './metrics';

export type CircuitState = 'closed' | 'open' | 'half-open';

interface CircuitBreakerOptions {
  name: string;
  failureThreshold: number;
  resetTimeoutMs: number;
  halfOpenRequests: number;
}

interface CircuitBreakerStats {
  state: CircuitState;
  failures: number;
  successes: number;
  lastFailureTime: number | null;
  nextAttemptTime: number | null;
}

export class CircuitBreaker {
  private state: CircuitState = 'closed';
  private failures = 0;
  private successes = 0;
  private lastFailureTime: number | null = null;
  private halfOpenAttempts = 0;

  constructor(private options: CircuitBreakerOptions) {
    this.updateMetrics();
  }

  private updateMetrics(): void {
    const stateValue = this.state === 'closed' ? 0 : this.state === 'open' ? 1 : 2;
    circuitBreakerState.set({ api: this.options.name }, stateValue);
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'open') {
      if (this.shouldAttemptReset()) {
        this.transitionTo('half-open');
      } else {
        throw new CircuitOpenError(
          `Circuit breaker ${this.options.name} is open`,
          this.getNextAttemptTime()
        );
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private shouldAttemptReset(): boolean {
    if (!this.lastFailureTime) return true;
    return Date.now() >= this.lastFailureTime + this.options.resetTimeoutMs;
  }

  private getNextAttemptTime(): number {
    if (!this.lastFailureTime) return Date.now();
    return this.lastFailureTime + this.options.resetTimeoutMs;
  }

  private onSuccess(): void {
    if (this.state === 'half-open') {
      this.halfOpenAttempts++;
      if (this.halfOpenAttempts >= this.options.halfOpenRequests) {
        this.transitionTo('closed');
      }
    } else {
      this.successes++;
    }
  }

  private onFailure(): void {
    this.lastFailureTime = Date.now();
    this.failures++;

    if (this.state === 'half-open') {
      this.transitionTo('open');
    } else if (this.failures >= this.options.failureThreshold) {
      this.transitionTo('open');
    }
  }

  private transitionTo(newState: CircuitState): void {
    const previousState = this.state;
    this.state = newState;

    logger.info(
      {
        circuitBreaker: this.options.name,
        previousState,
        newState,
        failures: this.failures,
      },
      'Circuit breaker state changed'
    );

    if (newState === 'closed') {
      this.failures = 0;
      this.halfOpenAttempts = 0;
    } else if (newState === 'half-open') {
      this.halfOpenAttempts = 0;
    }

    this.updateMetrics();
  }

  getStats(): CircuitBreakerStats {
    return {
      state: this.state,
      failures: this.failures,
      successes: this.successes,
      lastFailureTime: this.lastFailureTime,
      nextAttemptTime: this.state === 'open' ? this.getNextAttemptTime() : null,
    };
  }

  getState(): CircuitState {
    return this.state;
  }

  // For testing
  reset(): void {
    this.state = 'closed';
    this.failures = 0;
    this.successes = 0;
    this.lastFailureTime = null;
    this.halfOpenAttempts = 0;
    this.updateMetrics();
  }
}

export class CircuitOpenError extends Error {
  constructor(
    message: string,
    public retryAfter: number
  ) {
    super(message);
    this.name = 'CircuitOpenError';
  }
}

// Pre-configured circuit breakers for external APIs
export const abuseIPDBCircuitBreaker = new CircuitBreaker({
  name: 'abuseipdb',
  failureThreshold: 5,
  resetTimeoutMs: 30000, // 30 seconds
  halfOpenRequests: 2,
});

export const ipqsCircuitBreaker = new CircuitBreaker({
  name: 'ipqualityscore',
  failureThreshold: 5,
  resetTimeoutMs: 30000, // 30 seconds
  halfOpenRequests: 2,
});
