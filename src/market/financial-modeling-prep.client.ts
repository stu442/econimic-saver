import { env } from '../config/env';

export interface HistoricalDailyPoint {
  date: string;
  close: number;
}

interface FinancialModelingPrepResponse {
  symbol: string;
  historical?: Array<{
    date: string;
    close: number;
  }>;
  // serietype=line 요청 시 data 필드가 내려오는 경우가 있어 조합적으로 처리한다.
  data?: Array<{
    date: string;
    value: number;
  }>;
}

export async function fetchHistoricalDailyClose(symbol: string): Promise<HistoricalDailyPoint[]> {
  const baseUrl = env.fmpBaseUrl.replace(/\/$/, '');
  const url = new URL(`${baseUrl}/historical-price-full/${encodeURIComponent(symbol)}`);
  url.searchParams.set('apikey', env.fmpApiKey);
  url.searchParams.set('serietype', 'line');

  const response = await fetch(url);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`FinancialModelingPrep API 호출 실패 (status=${response.status}): ${body}`);
  }

  const payload = (await response.json()) as FinancialModelingPrepResponse;

  if (Array.isArray(payload.historical)) {
    return payload.historical
      .filter((entry): entry is { date: string; close: number } => typeof entry.close === 'number')
      .map((entry) => ({ date: entry.date, close: entry.close }));
  }

  if (Array.isArray(payload.data)) {
    return payload.data
      .filter((entry): entry is { date: string; value: number } => typeof entry.value === 'number')
      .map((entry) => ({ date: entry.date, close: entry.value }));
  }

  throw new Error('FinancialModelingPrep 응답에 일별 데이터가 없습니다.');
}
