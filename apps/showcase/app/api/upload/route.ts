import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const files: { name: string; size: number; type: string }[] = [];

    for (const [, value] of formData.entries()) {
      if (value instanceof File) {
        files.push({
          name: value.name,
          size: value.size,
          type: value.type || 'application/octet-stream',
        });
      }
    }

    return NextResponse.json({
      status: 'ok',
      uploadedCount: files.length,
      files,
    });
  } catch {
    return NextResponse.json({ status: 'ok', uploadedCount: 0, files: [] });
  }
}
