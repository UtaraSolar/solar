DROP TRIGGER latest_count_update;
CREATE TRIGGER latest_count_update AFTER UPDATE OF health,tier ON station_latest WHEN NEW.health IS NOT OLD.health OR NEW.tier IS NOT OLD.tier BEGIN
 UPDATE fleet_status SET active=active+(NEW.tier='active')-(OLD.tier='active'),daily=daily+(NEW.tier='daily')-(OLD.tier='daily'),Healthy=Healthy+(NEW.health='Healthy')-(OLD.health='Healthy'),Attention=Attention+(NEW.health='Attention')-(OLD.health='Attention'),Warning=Warning+(NEW.health='Warning')-(OLD.health='Warning'),Critical=Critical+(NEW.health='Critical')-(OLD.health='Critical'),Offline=Offline+(NEW.health='Offline')-(OLD.health='Offline') WHERE id='fleet'; END;
CREATE TRIGGER latest_revision_update AFTER UPDATE OF record_json ON station_latest WHEN NEW.record_json IS NOT OLD.record_json BEGIN UPDATE data_revision SET revision=revision+1 WHERE id='fleet'; END;
DROP TRIGGER latest_learning_update;
CREATE TRIGGER latest_learning_update AFTER UPDATE OF stage,tier ON station_latest WHEN NEW.stage IS NOT OLD.stage OR NEW.tier IS NOT OLD.tier BEGIN UPDATE fleet_learning_counts SET n=n+(NEW.tier='active' AND NEW.stage=stage)-(OLD.tier='active' AND OLD.stage=stage) WHERE stage IN (NEW.stage,OLD.stage); END;
DROP TRIGGER latest_policy;
CREATE TRIGGER latest_policy AFTER UPDATE OF tier,mode,reason,expires_at ON monitoring_policies WHEN NEW.tier IS NOT OLD.tier OR NEW.mode IS NOT OLD.mode OR NEW.reason IS NOT OLD.reason OR NEW.expires_at IS NOT OLD.expires_at BEGIN
 UPDATE station_latest SET tier=NEW.tier,record_json=json_set(record_json,'$.monitoring',json_object('mode',CASE WHEN NEW.tier='daily' THEN 'daily' ELSE NEW.mode END,'reason',NEW.reason,'interval_minutes',NEW.interval_minutes,'expires_at',NEW.expires_at,'next_poll_at',NEW.next_poll_at,'last_outcome',NEW.last_outcome,'last_polled_at',NEW.last_polled_at)),detail_json=json_set(detail_json,'$.monitoring',json_object('mode',CASE WHEN NEW.tier='daily' THEN 'daily' ELSE NEW.mode END,'reason',NEW.reason,'interval_minutes',NEW.interval_minutes,'expires_at',NEW.expires_at,'next_poll_at',NEW.next_poll_at,'last_outcome',NEW.last_outcome,'last_polled_at',NEW.last_polled_at)) WHERE station_id=NEW.station_id; END;

DROP INDEX timeseries_station_time;
DROP INDEX fleet_jobs_queue;
DROP INDEX jobs_daily_status;
