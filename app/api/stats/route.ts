import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';

export const runtime = 'nodejs';

const FILE_PATH = '/tmp/survey-submissions.json';

type Item = {
  satisfaction: number;
  features: string[];
  frequency: string;
  nps: number;
  createdAt?: string;
};

async function readAll(): Promise<Item[]> {
  try {
    const raw = await fs.readFile(FILE_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (e: any) {
    return [] as Item[];
  }
}

export async function GET() {
  const items = await readAll();
  const totalResponses = items.length;

  const avg = totalResponses === 0 ? 0 : items.reduce((a, b) => a + (Number(b.satisfaction) || 0), 0) / totalResponses;

  let promoters = 0, detractors = 0;
  for (const it of items) {
    const score = Number(it.nps) || 0;
    if (score >= 9) promoters++;
    else if (score <= 6) detractors++;
  }
  const nps = totalResponses === 0 ? 0 : ((promoters / totalResponses) - (detractors / totalResponses)) * 100;

  const featureCounts: Record<string, number> = {};
  const frequencyCounts: Record<string, number> = {};
  for (const it of items) {
    for (const f of (it.features || [])) {
      featureCounts[f] = (featureCounts[f] || 0) + 1;
    }
    const fr = it.frequency || 'Unknown';
    frequencyCounts[fr] = (frequencyCounts[fr] || 0) + 1;
  }

  return NextResponse.json({
    totalResponses,
    averageSatisfaction: avg,
    nps,
    featureCounts,
    frequencyCounts,
    lastUpdated: new Date().toISOString()
  });
}
