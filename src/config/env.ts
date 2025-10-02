import { config } from 'dotenv';
config();

const DEFAULT_FMP_BASE_URL = 'https://financialmodelingprep.com/api/v3';

const fmpApiKey = process.env.FMP_API_KEY ?? 'demo';

if (!fmpApiKey) {
  throw new Error('환경 변수 FMP_API_KEY가 설정되지 않았습니다.');
}

export const env = {
  fmpApiKey,
  fmpBaseUrl: process.env.FMP_BASE_URL ?? DEFAULT_FMP_BASE_URL,
};
