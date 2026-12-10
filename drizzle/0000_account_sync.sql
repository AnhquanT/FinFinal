CREATE TABLE IF NOT EXISTS study_accounts (
 owner_id TEXT PRIMARY KEY,
 revision TEXT NOT NULL,
 updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS study_chunks (
 owner_id TEXT NOT NULL,
 revision TEXT NOT NULL,
 part INTEGER NOT NULL,
 payload TEXT NOT NULL,
 PRIMARY KEY(owner_id, revision, part)
);
