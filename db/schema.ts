import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core';

export const drafts = sqliteTable('drafts', {
  ownerId: text('owner_id').notNull(),
  clipId: text('clip_id').notNull(),
  document: text('document').notNull(),
  revision: integer('revision').notNull().default(1),
  updatedAt: text('updated_at').notNull(),
}, table => [primaryKey({ columns: [table.ownerId, table.clipId] })]);

export const publications = sqliteTable('publications', {
  slug: text('slug').primaryKey(),
  clipId: text('clip_id').notNull().unique(),
  authorId: text('author_id').notNull(),
  payload: text('payload').notNull(),
  version: integer('version').notNull().default(1),
  draftRevision: integer('draft_revision').notNull(),
  publishedAt: text('published_at').notNull(),
});

export const publicationRevisions = sqliteTable('publication_revisions', {
  slug: text('slug').notNull(),
  version: integer('version').notNull(),
  payload: text('payload').notNull(),
  publishedAt: text('published_at').notNull(),
}, table => [primaryKey({ columns: [table.slug, table.version] })]);

export const practiceTakes = sqliteTable('practice_takes', {
 id: text('id').primaryKey(),
 ownerId: text('owner_id').notNull(),
 title: text('title').notNull(),
 notes: text('notes').notNull(),
 tags: text('tags').notNull(),
 objectKey: text('object_key').notNull(),
 mime: text('mime').notNull(),
 fileName: text('file_name').notNull(),
 expectedSize: integer('expected_size').notNull(),
 status: text('status').notNull().default('pending'),
 createdAt: text('created_at').notNull(),
});
