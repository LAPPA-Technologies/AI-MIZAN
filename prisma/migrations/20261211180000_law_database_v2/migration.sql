-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'EDITOR', 'REVIEWER');

-- CreateEnum
CREATE TYPE "LawStatus" AS ENUM ('IN_FORCE', 'REPEALED');

-- CreateEnum
CREATE TYPE "VersionStatus" AS ENUM ('DRAFT', 'IN_REVIEW', 'SIGNED_OFF', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "TextStatus" AS ENUM ('EXTRACTED', 'CHECKED', 'APPROVED', 'SENT_BACK');

-- CreateEnum
CREATE TYPE "ArticleStatus" AS ENUM ('IN_FORCE', 'REPEALED');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "password_hash" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "laws" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "legacy_code" TEXT,
    "kind" TEXT NOT NULL,
    "number" TEXT,
    "title_ar" TEXT NOT NULL,
    "title_fr" TEXT NOT NULL,
    "title_en" TEXT,
    "domain" TEXT,
    "dahir_ref" TEXT,
    "bo_ref" TEXT,
    "status" "LawStatus" NOT NULL DEFAULT 'IN_FORCE',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "laws_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "law_versions" (
    "id" TEXT NOT NULL,
    "law_id" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "effective_from" TIMESTAMP(3),
    "effective_to" TIMESTAMP(3),
    "amended_by" TEXT,
    "status" "VersionStatus" NOT NULL DEFAULT 'DRAFT',
    "last_checked_at" TIMESTAMP(3),
    "submitted_at" TIMESTAMP(3),
    "signed_off_by_id" TEXT,
    "signed_off_at" TIMESTAMP(3),
    "sign_off_note" TEXT,
    "published_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "law_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "source_documents" (
    "id" TEXT NOT NULL,
    "version_id" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT,
    "official_url" TEXT,
    "storage_url" TEXT,
    "sha256" TEXT NOT NULL,
    "page_count" INTEGER NOT NULL,
    "page_offset" INTEGER NOT NULL DEFAULT 0,
    "is_scanned" BOOLEAN NOT NULL DEFAULT false,
    "fetched_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "source_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "structure_nodes" (
    "id" TEXT NOT NULL,
    "version_id" TEXT NOT NULL,
    "parent_id" TEXT,
    "level" TEXT NOT NULL,
    "number" TEXT,
    "heading_ar" TEXT,
    "heading_fr" TEXT,
    "position" INTEGER NOT NULL,

    CONSTRAINT "structure_nodes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "articles" (
    "id" TEXT NOT NULL,
    "version_id" TEXT NOT NULL,
    "node_id" TEXT,
    "number" TEXT NOT NULL,
    "number_sort" INTEGER NOT NULL,
    "suffix_sort" INTEGER NOT NULL DEFAULT 0,
    "position" INTEGER NOT NULL,
    "status" "ArticleStatus" NOT NULL DEFAULT 'IN_FORCE',

    CONSTRAINT "articles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "article_texts" (
    "id" TEXT NOT NULL,
    "article_id" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "raw_text" TEXT NOT NULL,
    "source_document_id" TEXT,
    "page_start" INTEGER,
    "page_end" INTEGER,
    "flags" JSONB,
    "status" "TextStatus" NOT NULL DEFAULT 'EXTRACTED',
    "checked_by_id" TEXT,
    "checked_at" TIMESTAMP(3),
    "approved_by_id" TEXT,
    "approved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "article_texts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "review_comments" (
    "id" TEXT NOT NULL,
    "article_text_id" TEXT NOT NULL,
    "author_id" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "resolved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "review_comments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "error_reports" (
    "id" TEXT NOT NULL,
    "article_text_id" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "contact" TEXT,
    "status" TEXT NOT NULL DEFAULT 'open',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "error_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entity_id" TEXT NOT NULL,
    "before" JSONB,
    "after" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "laws_slug_key" ON "laws"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "laws_legacy_code_key" ON "laws"("legacy_code");

-- CreateIndex
CREATE INDEX "law_versions_law_id_status_idx" ON "law_versions"("law_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "law_versions_law_id_label_key" ON "law_versions"("law_id", "label");

-- CreateIndex
CREATE INDEX "source_documents_version_id_language_idx" ON "source_documents"("version_id", "language");

-- CreateIndex
CREATE INDEX "structure_nodes_version_id_position_idx" ON "structure_nodes"("version_id", "position");

-- CreateIndex
CREATE INDEX "articles_version_id_number_sort_suffix_sort_idx" ON "articles"("version_id", "number_sort", "suffix_sort");

-- CreateIndex
CREATE UNIQUE INDEX "articles_version_id_number_key" ON "articles"("version_id", "number");

-- CreateIndex
CREATE INDEX "article_texts_status_idx" ON "article_texts"("status");

-- CreateIndex
CREATE UNIQUE INDEX "article_texts_article_id_language_key" ON "article_texts"("article_id", "language");

-- CreateIndex
CREATE INDEX "review_comments_article_text_id_idx" ON "review_comments"("article_text_id");

-- CreateIndex
CREATE INDEX "error_reports_status_idx" ON "error_reports"("status");

-- CreateIndex
CREATE INDEX "audit_logs_entity_entity_id_idx" ON "audit_logs"("entity", "entity_id");

-- CreateIndex
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs"("created_at");

-- AddForeignKey
ALTER TABLE "law_versions" ADD CONSTRAINT "law_versions_law_id_fkey" FOREIGN KEY ("law_id") REFERENCES "laws"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "law_versions" ADD CONSTRAINT "law_versions_signed_off_by_id_fkey" FOREIGN KEY ("signed_off_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "source_documents" ADD CONSTRAINT "source_documents_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "law_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "structure_nodes" ADD CONSTRAINT "structure_nodes_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "law_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "structure_nodes" ADD CONSTRAINT "structure_nodes_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "structure_nodes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "law_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "articles" ADD CONSTRAINT "articles_node_id_fkey" FOREIGN KEY ("node_id") REFERENCES "structure_nodes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_texts" ADD CONSTRAINT "article_texts_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_texts" ADD CONSTRAINT "article_texts_source_document_id_fkey" FOREIGN KEY ("source_document_id") REFERENCES "source_documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_texts" ADD CONSTRAINT "article_texts_checked_by_id_fkey" FOREIGN KEY ("checked_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "article_texts" ADD CONSTRAINT "article_texts_approved_by_id_fkey" FOREIGN KEY ("approved_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_comments" ADD CONSTRAINT "review_comments_article_text_id_fkey" FOREIGN KEY ("article_text_id") REFERENCES "article_texts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review_comments" ADD CONSTRAINT "review_comments_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "error_reports" ADD CONSTRAINT "error_reports_article_text_id_fkey" FOREIGN KEY ("article_text_id") REFERENCES "article_texts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

