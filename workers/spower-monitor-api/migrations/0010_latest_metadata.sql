CREATE INDEX latest_stage ON station_latest(stage,priority,station_id);
CREATE INDEX latest_generation ON station_latest(generation_power_kw DESC,station_id);
CREATE INDEX latest_battery ON station_latest(battery_soc_percent DESC,station_id);
CREATE INDEX latest_timestamp ON station_latest(provider_timestamp DESC,station_id);
UPDATE station_latest SET stage=CASE
 WHEN json_extract(detail_json,'$.telemetry_status')='metadata_only' THEN 'Insufficient Data'
 WHEN COALESCE(json_extract(detail_json,'$.telemetry_complete'),0)=0 OR provider_timestamp IS NULL OR provider_timestamp='' OR provider_timestamp<strftime('%Y-%m-%dT%H:%M:%fZ','now','-30 minutes') THEN 'Data Gap'
 WHEN COALESCE(json_extract(detail_json,'$.station.data_days'),0)<3 THEN 'Learning'
 WHEN json_extract(detail_json,'$.station.data_days')<7 THEN 'Early Pattern'
 WHEN json_extract(detail_json,'$.station.data_days')<14 THEN 'Preliminary Profile'
 WHEN json_extract(detail_json,'$.station.data_days')<30 THEN 'Reliable Profile'
 ELSE 'Mature Baseline' END;
UPDATE station_latest SET health='Attention',priority=2,record_json=json_set(record_json,'$.severity','Attention'),detail_json=json_set(detail_json,'$.severity','Attention') WHERE health='Healthy' AND (provider_timestamp IS NULL OR provider_timestamp='' OR provider_timestamp<strftime('%Y-%m-%dT%H:%M:%fZ','now','-30 minutes'));
