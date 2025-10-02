import { prisma } from './database/prisma-client';
import { fetchIndexSeries, storeIndexSeries } from './market/market-data.service';

async function main(): Promise<void> {
  try {
    const series = await fetchIndexSeries();
    const summaries = await storeIndexSeries(series);

    console.log('지수 종가 데이터를 DB에 저장했습니다.');
    summaries.forEach((summary) => {
      console.log(
        `${summary.symbol} (indicator=${summary.indicatorCode}) → ${summary.insertedObservations}/${summary.totalFetched}건 저장`,
      );
    });
  } catch (error) {
    if (error instanceof Error) {
      console.error('지수 종가 데이터를 가져오는 중 오류가 발생했습니다.');
      console.error(error.message);
      return;
    }

    console.error('알 수 없는 오류가 발생했습니다.');
  } finally {
    await prisma.$disconnect();
  }
}

void main();
