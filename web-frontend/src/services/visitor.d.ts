export function connected(): boolean;
export function subscribeVisitor(listener: () => void): () => void;
export function forgetVisitor(): void;
export function visitorURL(op: 'health' | 'schema' | 'generate' | 'suggest'): URL;
export function connectVisitor(value: string, signal: AbortSignal): Promise<void>;
export function postAI(endpoint: URL, body: string, signal: AbortSignal): Promise<Response>;
