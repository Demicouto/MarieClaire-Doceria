CREATE TYPE "StockStatus" AS ENUM ('AVAILABLE', 'LIMITED', 'UNAVAILABLE');
CREATE TYPE "SaleStatus" AS ENUM ('PENDING', 'CONFIRMED', 'DELIVERED', 'CANCELED');

ALTER TABLE "Product"
ADD COLUMN "slug" TEXT,
ADD COLUMN "displayOrder" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "stockStatus" "StockStatus" NOT NULL DEFAULT 'AVAILABLE';

UPDATE "Product"
SET "slug" = CASE
  WHEN "name" = 'Brownie recheado' THEN 'brownie-recheado'
  WHEN "name" = 'Brownie com gotas' THEN 'brownie-com-gotas'
  WHEN "name" = 'Cookie recheado com nutella' THEN 'cookie-recheado-com-nutella'
  WHEN "name" = 'Brownie tradicional' THEN 'brownie-tradicional'
  ELSE LOWER(REGEXP_REPLACE("name", '[^a-zA-Z0-9]+', '-', 'g')) || '-' || SUBSTRING("id" FROM 1 FOR 8)
END
WHERE "slug" IS NULL;

ALTER TABLE "Product" ALTER COLUMN "slug" SET NOT NULL;

ALTER TABLE "Sale"
ADD COLUMN "status" "SaleStatus" NOT NULL DEFAULT 'CONFIRMED',
ADD COLUMN "notes" TEXT;

CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
CREATE INDEX "Product_slug_idx" ON "Product"("slug");
