-- Drop validade tracking from stock items.
ALTER TABLE "Ingredient" DROP COLUMN IF EXISTS "expiresAt";
ALTER TABLE "StockMovement" DROP COLUMN IF EXISTS "expiresAt";
