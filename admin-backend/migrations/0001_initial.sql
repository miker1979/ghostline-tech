CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    display_name TEXT NOT NULL DEFAULT '',
    service TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
    message TEXT NOT NULL,
    consent INTEGER NOT NULL CHECK(consent IN (0,1)),
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK(status IN ('pending','published','rejected','hidden')),
    CHECK(status <> 'published' OR consent = 1)
);

CREATE INDEX IF NOT EXISTS reviews_status
ON reviews(status, created_at);

CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    service TEXT NOT NULL,
    summary TEXT NOT NULL,
    deliverables TEXT NOT NULL DEFAULT '[]',
    url TEXT NOT NULL DEFAULT '',
    permission INTEGER NOT NULL CHECK(permission IN (0,1)),
    published INTEGER NOT NULL DEFAULT 0
        CHECK(published IN (0,1)),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    CHECK(published = 0 OR permission = 1)
);
