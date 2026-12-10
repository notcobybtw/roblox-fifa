ALTER TABLE nations ADD COLUMN owner_name TEXT;
ALTER TABLE nations ADD COLUMN owner_roblox TEXT;
ALTER TABLE nations ADD COLUMN owner_profile TEXT;
ALTER TABLE nations ADD COLUMN owner_avatar TEXT;
CREATE TABLE IF NOT EXISTS clubs(id INTEGER PRIMARY KEY,name TEXT NOT NULL,league_id INTEGER NOT NULL REFERENCES leagues(id),logo TEXT,roblox TEXT,discord TEXT,published INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS editions(id INTEGER PRIMARY KEY,name TEXT NOT NULL,competition_id INTEGER NOT NULL REFERENCES competitions(id),host TEXT,format TEXT,published INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS entrants(id INTEGER PRIMARY KEY,name TEXT NOT NULL,edition_id INTEGER NOT NULL REFERENCES editions(id),team_id INTEGER NOT NULL,team_type TEXT NOT NULL,group_name TEXT,published INTEGER DEFAULT 0,UNIQUE(edition_id,team_type,team_id));
