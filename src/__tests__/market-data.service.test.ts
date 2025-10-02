import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  fetchAndStoreDailyCloses,
  fetchIndexSeries,
  getDefaultIndices,
  storeIndexSeries,
} from '../market/market-data.service';

const indicatorUpsert = vi.fn();
const observationCreateMany = vi.fn();

vi.mock('../database/prisma-client', () => ({
  prisma: {
    indicator: {
      upsert: indicatorUpsert,
    },
    observation: {
      createMany: observationCreateMany,
    },
  },
}));

describe('market-data.service', () => {
  beforeEach(() => {
    indicatorUpsert.mockReset();
    observationCreateMany.mockReset();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetchIndexSeries가 기본 지수를 반환하고 fetch 응답을 그대로 노출한다', async () => {
    const responses = [
      {
        historical: [
          { date: '2024-01-01', close: 100 },
          { date: '2024-01-02', close: 101 },
        ],
      },
      {
        data: [
          { date: '2024-01-01', value: 200 },
          { date: '2024-01-02', value: 201 },
        ],
      },
    ];
    const expectedHistorical = responses[0]?.historical ?? [];

    let callCount = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => responses[callCount++],
        text: async () => JSON.stringify(responses[callCount - 1]),
      })),
    );

    const series = await fetchIndexSeries();

    expect(series.length).toBe(2);
    const [first, second] = series;
    expect(first?.series).toEqual(expectedHistorical);
    expect(second?.series).toEqual([
      { date: '2024-01-01', close: 200 },
      { date: '2024-01-02', close: 201 },
    ]);
  });

  it('storeIndexSeries가 Prisma에 데이터 저장 후 요약을 반환한다', async () => {
    const definition = { code: 'sp500', symbol: '^GSPC', name: 'S&P 500' };
    const series = [
      { date: '2024-01-01', close: 100 },
      { date: '2024-01-02', close: Number.NaN },
      { date: 'invalid-date', close: 102 },
    ];

    indicatorUpsert.mockResolvedValue({
      id: 1,
      code: 'sp500',
      title: 'S&P 500',
      unit: 'index',
      frequency: 'D',
    });
    observationCreateMany.mockResolvedValue({ count: 1 });

    const summaries = await storeIndexSeries([{ definition, series }]);

    expect(indicatorUpsert).toHaveBeenCalledTimes(1);
    expect(observationCreateMany).toHaveBeenCalledTimes(1);
    const firstCall = observationCreateMany.mock.calls[0]?.[0];
    const data = firstCall?.data;
    expect(Array.isArray(data) ? data.length : 0).toBe(1);
    expect(data?.[0]?.ts).toBeInstanceOf(Date);

    expect(summaries).toEqual([
      {
        indicatorId: 1,
        indicatorCode: 'sp500',
        symbol: '^GSPC',
        insertedObservations: 1,
        totalFetched: 1,
      },
    ]);
  });

  it('fetchAndStoreDailyCloses가 fetch와 store를 연계 실행한다', async () => {
    const responses = [
      { historical: [{ date: '2024-01-01', close: 100 }] },
      { historical: [{ date: '2024-01-01', close: 200 }] },
    ];

    const fetchMock = vi.fn(async () => ({
        ok: true,
        status: 200,
        json: async () => responses.shift(),
        text: async () => 'ok',
      }));
    vi.stubGlobal('fetch', fetchMock);

    indicatorUpsert.mockResolvedValueOnce({
      id: 1,
      code: 'sp500',
      title: 'S&P 500',
      unit: 'index',
      frequency: 'D',
    });
    indicatorUpsert.mockResolvedValueOnce({
      id: 2,
      code: 'nasdaq-composite',
      title: 'NASDAQ Composite',
      unit: 'index',
      frequency: 'D',
    });
    observationCreateMany.mockResolvedValue({ count: 1 });

    const summaries = await fetchAndStoreDailyCloses();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(indicatorUpsert).toHaveBeenCalledTimes(2);
    expect(observationCreateMany).toHaveBeenCalledTimes(2);
    expect(summaries).toHaveLength(2);
  });

  it('getDefaultIndices가 새로운 복사본을 반환한다', () => {
    const defaults = getDefaultIndices();
    if (defaults[0]) {
      defaults[0].code = 'mutated';
    }

    const reloaded = getDefaultIndices();
    expect(reloaded[0]?.code).toBe('sp500');
  });
});
