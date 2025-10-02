import { Prisma } from '@prisma/client';

import { prisma } from '../database/prisma-client';
import { fetchHistoricalDailyClose, HistoricalDailyPoint } from './financial-modeling-prep.client';
import { assert } from 'node:console';

export interface IndexDefinition {
  code: string;
  symbol: string;
  name: string;
}

export interface StoredIndexSummary {
  indicatorId: number;
  indicatorCode: string;
  symbol: string;
  insertedObservations: number;
  totalFetched: number;
}

export interface IndexSeries {
  definition: IndexDefinition;
  series: HistoricalDailyPoint[];
}

const DEFAULT_INDICES: IndexDefinition[] = [
  { code: 'sp500', symbol: '^GSPC', name: 'S&P 500' },
  { code: 'nasdaq-composite', symbol: '^IXIC', name: 'NASDAQ Composite' },
];

export async function fetchIndexSeries(
  indices: IndexDefinition[] = DEFAULT_INDICES,
): Promise<IndexSeries[]> {
  assert(indices.length > 0, 'indices must be an array');

  const series = await Promise.all(
    indices.map(async (definition) => ({
      definition,
      series: await fetchHistoricalDailyClose(definition.symbol),
    })),
  );

  return series;
}

export async function storeIndexSeries(series: IndexSeries[]): Promise<StoredIndexSummary[]> {
  const summaries: StoredIndexSummary[] = [];

  for (const { definition, series: dailySeries } of series) {
    const sanitizedSeries = sanitizeSeries(dailySeries);

    const indicator = await prisma.indicator.upsert({
      where: { code: definition.code },
      update: {
        title: definition.name,
        unit: 'index',
        frequency: 'D',
      },
      create: {
        code: definition.code,
        title: definition.name,
        unit: 'index',
        frequency: 'D',
        description: `${definition.name} 일별 종가`,
      },
    });

    const data = sanitizedSeries.map((point) => ({
      indicatorId: indicator.id,
      ts: new Date(point.date),
      value: new Prisma.Decimal(point.close),
    }));

    const { count } = await prisma.observation.createMany({
      data,
      skipDuplicates: true,
    });

    summaries.push({
      indicatorId: indicator.id,
      indicatorCode: indicator.code,
      symbol: definition.symbol,
      insertedObservations: count,
      totalFetched: sanitizedSeries.length,
    });
  }

  return summaries;
}

export async function fetchAndStoreDailyCloses(
  indices: IndexDefinition[] = DEFAULT_INDICES,
): Promise<StoredIndexSummary[]> {
  const series = await fetchIndexSeries(indices);
  return storeIndexSeries(series);
}

function sanitizeSeries(series: HistoricalDailyPoint[]): HistoricalDailyPoint[] {
  return series.filter((point) => {
    const date = new Date(point.date);
    return Number.isFinite(point.close) && !Number.isNaN(date.valueOf());
  });
}

export function getDefaultIndices(): IndexDefinition[] {
  return DEFAULT_INDICES.map((definition) => ({ ...definition }));
}
