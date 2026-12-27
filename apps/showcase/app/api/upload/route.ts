const maxFileBytes = 5 * 1024 * 1024;
const maxRequestBytes = 10 * 1024 * 1024;

function reject(status: number) {
  return Response.json({ status: 'error' }, { status });
}

async function readLimitedBody(body: ReadableStream<Uint8Array>, length: string | null) {
  const reader = body.getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let bytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxRequestBytes) {
      void reader.cancel().catch(() => {});
      return reject(413);
    }
    chunks.push(new Uint8Array(value));
  }
  if (length !== null && Number(length) !== bytes) return reject(400);
  return new Blob(chunks);
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== 'development') return new Response(null, { status: 404 });

  const length = request.headers.get('content-length');
  if (length !== null && !/^\d+$/.test(length)) return reject(400);
  if (Number(length) > maxRequestBytes) return reject(413);
  const contentType = request.headers.get('content-type') ?? '';
  if (!/^multipart\/form-data\s*(?:;|$)/i.test(contentType)) return reject(415);
  if (!request.body) return reject(400);

  try {
    const body = await readLimitedBody(request.body, length);
    if (body instanceof Response) return body;
    const formData = await new Response(body, {
      headers: { 'Content-Type': contentType },
    }).formData();
    const files = [];
    for (const value of formData.values()) {
      if (typeof value === 'string') continue;
      if (files.length >= 5 || value.size > maxFileBytes) return reject(413);
      files.push({ name: value.name, size: value.size, type: value.type || 'application/octet-stream' });
    }
    if (!files.length) return reject(400);
    return Response.json({ status: 'ok', uploadedCount: files.length, files });
  } catch {
    return reject(400);
  }
}
