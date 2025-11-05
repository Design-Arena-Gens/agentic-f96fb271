import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';

export const runtime = 'nodejs';

const FILE_PATH = '/tmp/survey-submissions.json';

async function readAll(): Promise<any[]> {
  try {
    const raw = await fs.readFile(FILE_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (e: any) {
    return [];
  }
}

async function writeAll(items: any[]): Promise<void> {
  await fs.writeFile(FILE_PATH, JSON.stringify(items, null, 2), 'utf8');
}

function validate(body: any): { ok: boolean; message?: string } {
  if (!body) return { ok: false, message: 'Empty' };
  if (!body.name || typeof body.name !== 'string') return { ok: false, message: 'name' };
  if (!body.ageRange) return { ok: false, message: 'ageRange' };
  if (!body.usesBankingApp) return { ok: false, message: 'usesBankingApp' };
  if (!body.frequency) return { ok: false, message: 'frequency' };
  if (body.email && typeof body.email === 'string' && !/\S+@\S+\.\S+/.test(body.email)) return { ok: false, message: 'email' };
  if (typeof body.satisfaction !== 'number') return { ok: false, message: 'satisfaction' };
  if (!Array.isArray(body.features)) return { ok: false, message: 'features' };
  if (!body.importance || typeof body.importance !== 'object') return { ok: false, message: 'importance' };
  if (typeof body.nps !== 'number') return { ok: false, message: 'nps' };
  if (!body.consent) return { ok: false, message: 'consent' };
  return { ok: true };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const v = validate(body);
    if (!v.ok) return NextResponse.json({ error: 'Invalid payload', field: v.message }, { status: 400 });

    const ip = req.headers.get('x-forwarded-for') || '0.0.0.0';
    const ua = req.headers.get('user-agent') || '';

    const items = await readAll();
    items.push({ ...body, createdAt: new Date().toISOString(), ip, ua });
    await writeAll(items);

    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
