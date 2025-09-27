-- CreateTable
CREATE TABLE "public"."Indicator" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "unit" TEXT,
    "frequency" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Indicator_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Observation" (
    "indicatorId" INTEGER NOT NULL,
    "ts" TIMESTAMP(3) NOT NULL,
    "value" DECIMAL(20,8) NOT NULL,

    CONSTRAINT "Observation_pkey" PRIMARY KEY ("indicatorId","ts")
);

-- CreateTable
CREATE TABLE "public"."News" (
    "id" SERIAL NOT NULL,
    "source" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "content" TEXT,
    "published" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "News_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Indicator_code_key" ON "public"."Indicator"("code");

-- CreateIndex
CREATE UNIQUE INDEX "News_url_key" ON "public"."News"("url");

-- CreateIndex
CREATE INDEX "News_published_idx" ON "public"."News"("published");

-- AddForeignKey
ALTER TABLE "public"."Observation" ADD CONSTRAINT "Observation_indicatorId_fkey" FOREIGN KEY ("indicatorId") REFERENCES "public"."Indicator"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
