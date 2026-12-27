export function getCspMode(
  value = process.env.CSP_MODE ?? (process.env.NODE_ENV === 'production' ? 'report-only' : 'off')
) {
  if (value === 'off' || value === 'report-only' || value === 'enforce') return value;
  throw new Error('CSP_MODE must be off, report-only or enforce');
}

export function requireNonce(value: string | null) {
  // 16 random bytes encoded as unpadded base64url.
  if (!value || !/^[\w-]{22}$/.test(value)) throw new Error('Missing or invalid CSP nonce');
  return value;
}

export function createCsp(mode: ReturnType<typeof getCspMode>, development: boolean) {
  if (mode === 'off') return null;

  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const nonce = Buffer.from(bytes).toString('base64url');
  const styles = `'self' 'nonce-${nonce}'`;
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ''}`,
    "script-src-attr 'none'",
    `style-src ${styles}`,
    `style-src-elem ${styles}`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${development ? ' ws: wss:' : ''}`,
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join('; ');
  const header = mode === 'report-only' ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy';
  return { nonce, policy, header };
}
