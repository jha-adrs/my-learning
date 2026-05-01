PRAGMA foreign_keys = ON;

-- Tracks ----------------------------------------------------------------------
CREATE TABLE tracks (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  title           TEXT NOT NULL,
  description     TEXT,
  source_format   TEXT CHECK (source_format IN ('json','markdown','manual')),
  source_payload  TEXT,
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE track_tags (
  track_id  INTEGER NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  tag       TEXT NOT NULL,
  PRIMARY KEY (track_id, tag)
);
CREATE INDEX idx_track_tags_tag ON track_tags(tag);

-- Sections --------------------------------------------------------------------
CREATE TABLE sections (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  track_id     INTEGER NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  description  TEXT,
  sort_order   REAL NOT NULL,
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX idx_sections_track ON sections(track_id, sort_order);

-- Items -----------------------------------------------------------------------
CREATE TABLE items (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  section_id    INTEGER NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  title         TEXT NOT NULL,
  notes         TEXT,
  type          TEXT CHECK (type IN ('task','resource','milestone','note')),
  url           TEXT,
  due_date      TEXT,
  status        TEXT NOT NULL DEFAULT 'not_started'
                  CHECK (status IN ('not_started','in_progress','completed')),
  started_at    TEXT,
  completed_at  TEXT,
  sort_order    REAL NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX idx_items_section ON items(section_id, sort_order);
CREATE INDEX idx_items_status  ON items(status);

-- Supplementary links on items ------------------------------------------------
CREATE TABLE item_links (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id     INTEGER NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  url         TEXT NOT NULL,
  title       TEXT,
  sort_order  REAL NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX idx_item_links_item ON item_links(item_id, sort_order);

-- Per-track journal -----------------------------------------------------------
CREATE TABLE track_log_entries (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  track_id    INTEGER NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  ts          TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  body        TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX idx_track_log_track ON track_log_entries(track_id, ts DESC);
