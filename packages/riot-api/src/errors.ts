export class RiotApiError extends Error {
  override readonly name = 'RiotApiError';

  constructor(
    message: string,
    readonly details: {
      /** HTTP status, or `0` for network errors and invalid calls. */
      status: number;
      /** Endpoint id, e.g. `match-v5.getMatch`. */
      endpoint: string;
      /** Request URL without the API key. */
      url?: string;
      /** Seconds from the `Retry-After` header, when present. */
      retryAfter?: number;
      /** Parsed response body, when there is one. */
      body?: unknown;
      cause?: unknown;
    },
  ) {
    super(message, details.cause === undefined ? undefined : { cause: details.cause });
  }

  get status(): number {
    return this.details.status;
  }

  get endpoint(): string {
    return this.details.endpoint;
  }

  get retryAfter(): number | undefined {
    return this.details.retryAfter;
  }

  /** The resource does not exist (e.g. unknown Riot ID, player without a Clash team). */
  get notFound(): boolean {
    return this.details.status === 404;
  }

  get rateLimited(): boolean {
    return this.details.status === 429;
  }
}
