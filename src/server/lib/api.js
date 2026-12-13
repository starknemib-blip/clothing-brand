import { NextResponse } from 'next/server';

export class ApiError extends Error {
  constructor(message, statusCode = 400, extra = {}) {
    super(message);
    this.statusCode = statusCode;
    this.extra = extra;
  }
}

export async function parseJson(request) {
  try {
    return await request.json();
  } catch {
    throw new ApiError('Invalid JSON request body.', 400);
  }
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function handleApiError(err) {
  if (err instanceof ApiError) {
    return NextResponse.json(
      { message: err.message, ...err.extra },
      { status: err.statusCode }
    );
  }

  if (err?.name === 'CastError') {
    return NextResponse.json({ message: 'Invalid resource identifier.' }, { status: 400 });
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return NextResponse.json({ message: `Duplicate value for ${field}.` }, { status: 409 });
  }

  if (err?.name === 'ValidationError') {
    const first = Object.values(err.errors || {})[0];
    return NextResponse.json(
      { message: first?.message || 'Validation failed.' },
      { status: 400 }
    );
  }

  const statusCode = err?.statusCode && err.statusCode >= 400 ? err.statusCode : 500;
  if (process.env.NODE_ENV !== 'test') {
    console.error('[API Error]', err?.message || err);
  }

  return NextResponse.json(
    { message: err?.message || 'Internal server error' },
    { status: statusCode }
  );
}
