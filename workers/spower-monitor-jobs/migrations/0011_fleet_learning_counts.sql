CREATE TABLE fleet_learning_counts(stage TEXT PRIMARY KEY,n INTEGER NOT NULL DEFAULT 0);
INSERT INTO fleet_learning_counts VALUES('Learning',0),('Early Pattern',0),('Preliminary Profile',0),('Reliable Profile',0),('Mature Baseline',0),('Re-learning',0),('Insufficient Data',0),('Data Gap',0);
UPDATE fleet_learning_counts SET n=(SELECT COUNT(*) FROM station_latest WHERE stage=fleet_learning_counts.stage AND tier='active');
CREATE TRIGGER latest_learning_insert AFTER INSERT ON station_latest BEGIN UPDATE fleet_learning_counts SET n=n+(NEW.tier='active' AND NEW.stage=stage); END;
CREATE TRIGGER latest_learning_update AFTER UPDATE OF stage,tier ON station_latest BEGIN UPDATE fleet_learning_counts SET n=n+(NEW.tier='active' AND NEW.stage=stage)-(OLD.tier='active' AND OLD.stage=stage) WHERE stage IN (NEW.stage,OLD.stage); END;
CREATE TABLE fleet_new_counts(scan_date TEXT PRIMARY KEY,n INTEGER NOT NULL DEFAULT 0);
INSERT INTO fleet_new_counts SELECT date(first_seen_at,'+8 hours'),COUNT(*) FROM stations GROUP BY date(first_seen_at,'+8 hours');
CREATE TRIGGER station_new_count AFTER INSERT ON stations BEGIN INSERT INTO fleet_new_counts(scan_date,n) VALUES(date(NEW.first_seen_at,'+8 hours'),1) ON CONFLICT(scan_date) DO UPDATE SET n=n+1; END;
