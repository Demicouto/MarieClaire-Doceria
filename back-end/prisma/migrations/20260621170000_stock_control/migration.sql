CREATE TYPE "StockMovementType" AS ENUM ('ENTRY', 'EXIT');

ALTER TABLE "Ingredient"
ADD COLUMN "minimumQuantity" DECIMAL(10,3) NOT NULL DEFAULT 0,
ADD COLUMN "expiresAt" TIMESTAMP(3);

CREATE TABLE "StockMovement" (
    "id" TEXT NOT NULL,
    "ingredientId" TEXT NOT NULL,
    "type" "StockMovementType" NOT NULL,
    "quantity" DECIMAL(10,3) NOT NULL,
    "note" TEXT,
    "occurredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StockMovement_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "StockMovement_ingredientId_occurredAt_idx"
ON "StockMovement"("ingredientId", "occurredAt");

ALTER TABLE "StockMovement"
ADD CONSTRAINT "StockMovement_ingredientId_fkey"
FOREIGN KEY ("ingredientId") REFERENCES "Ingredient"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
