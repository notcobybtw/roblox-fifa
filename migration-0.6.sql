ALTER TABLE matches ADD COLUMN edition_id INTEGER REFERENCES editions(id);
CREATE INDEX IF NOT EXISTS matches_edition ON matches(edition_id);
