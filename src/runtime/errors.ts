export class RuntimeError extends Error {
  readonly status?: number;
  readonly body?: string;

  constructor(message: string, options?: { status?: number; body?: string; cause?: unknown }) {
    super(message, options?.cause ? { cause: options.cause } : undefined);
    this.name = 'RuntimeError';
    this.status = options?.status;
    this.body = options?.body;
  }
}
