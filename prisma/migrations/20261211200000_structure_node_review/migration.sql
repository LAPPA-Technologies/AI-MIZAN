-- Headings (books, titles, chapters) get the same two-person review as article texts.
-- Additive only: new nullable columns plus a status that defaults to EXTRACTED.
ALTER TABLE "structure_nodes" ADD COLUMN     "approved_at" TIMESTAMP(3),
ADD COLUMN     "approved_by_id" TEXT,
ADD COLUMN     "checked_at" TIMESTAMP(3),
ADD COLUMN     "checked_by_id" TEXT,
ADD COLUMN     "page" INTEGER,
ADD COLUMN     "status" "TextStatus" NOT NULL DEFAULT 'EXTRACTED';
