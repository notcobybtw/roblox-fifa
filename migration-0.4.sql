ALTER TABLE executive ADD COLUMN discord_profile TEXT;
CREATE TABLE IF NOT EXISTS squad_members(id INTEGER PRIMARY KEY, nation_id INTEGER NOT NULL REFERENCES nations(id) ON DELETE CASCADE, name TEXT NOT NULL, roblox TEXT, profile TEXT, avatar TEXT, position TEXT NOT NULL, number INTEGER, leadership TEXT DEFAULT 'None', status TEXT DEFAULT 'Active', published INTEGER DEFAULT 0);
CREATE INDEX IF NOT EXISTS squad_nation ON squad_members(nation_id);
