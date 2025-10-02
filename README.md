# Economic Saver

## 개요
Economic Saver는 Financial Modeling Prep(FMP) API에서 주요 주가지수를 받아 PostgreSQL에 적재하고 관리하는 TypeScript 기반 백엔드 서비스입니다. Prisma ORM을 사용하여 지표(`Indicator`)와 관측치(`Observation`) 데이터를 영속화하며, 기본으로 S&P 500과 NASDAQ Composite 일별 종가를 수집합니다.

## 주요 구성
- `src/index.ts`: 지표 수집 파이프라인의 엔트리 포인트.
- `src/market/market-data.service.ts`: FMP API를 호출하고 데이터 저장을 담당하는 도메인 서비스.
- `prisma/schema.prisma`: PostgreSQL 스키마 정의 및 Prisma 모델.
- `docker-compose.yml`: 로컬 개발용 PostgreSQL 서비스 정의.

## 선행 조건
- Node.js 20 이상
- npm (Node 설치 시 포함)
- Docker & Docker Compose (로컬 DB 실행용)

## 설치 및 환경 설정
1. 의존성 설치
   ```bash
   npm install
   ```
2. 환경 변수 파일 준비
   ```bash
   cp .env.example .env.local
   ```
   필요시 `.env.local` 값을 수정한 뒤 `.env`에 반영하거나 Prisma CLI 실행 전 `.env`를 업데이트합니다.
3. 필수 환경 변수
   - `FMP_API_KEY`: FMP에서 발급받은 API 키 (기본값 `demo`).
   - `FMP_BASE_URL`(선택): 기본값은 `https://financialmodelingprep.com/api/v3`.
   - `DATABASE_URL`: Prisma와 애플리케이션이 사용할 PostgreSQL 연결 문자열.

## 데이터베이스 준비 및 접근
1. Docker로 PostgreSQL 실행
   ```bash
   docker compose up -d db
   ```
2. 마이그레이션 및 Prisma 클라이언트 생성
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```
3. psql로 직접 접속 (기본 설정 기준)
   ```bash
   psql "postgresql://frogsoo:mTwv1FgYfbN7C2@localhost:5432/economic_saver_db"
   ```
   다른 툴을 사용할 경우 동일한 연결 정보를 적용하면 됩니다.

## 실행
- 단발 실행(데이터 수집 파이프라인)
  ```bash
  npx ts-node src/index.ts
  ```
- 개발 모드(자동 재시작)
  ```bash
  npx nodemon --watch src --exec ts-node src/index.ts
  ```

## 테스트 및 품질 검사
- Node 테스트 러너
  ```bash
  node --test src/__tests__/
  ```
- Vitest (package.json 스크립트)
  ```bash
  npm test
  ```
- 타입 체크
  ```bash
  npx tsc --noEmit
  ```

## 참고
- API 호출은 `https://financialmodelingprep.com/api/v3/historical-price-full/{symbol}` 엔드포인트를 사용하며, `serietype=line` 파라미터로 일별 종가 시계열을 수집합니다.
- 지표 및 관측 데이터는 Prisma를 통해 `Indicator`, `Observation` 테이블에 저장됩니다.
