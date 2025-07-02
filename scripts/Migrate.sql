--RENAME EXISTING TABLE
ALTER TABLE IF EXISTS public.tbl_map_settings
    RENAME TO tbl_map_settings_backup;

-- RUN SCRIPTS TO CREATE NEW TABLES
-- Create_tbl_map_settings.sql
-- Create_tbl_map_settings_json.sql


--INSERT settings records
INSERT INTO public.tbl_map_settings(
	map_name, changed_date,  is_default, is_secured, allowed_roles, editor_roles)
SELECT id,  case when date_created is null then CURRENT_DATE else date_created end, is_default, is_secured, allowed_roles,allowed_roles
	FROM public.tbl_map_settings_backup;

--INSERT JSON records
INSERT INTO public.tbl_map_settings_json(
	 parent_id, version, active, created_date, json)
SELECT public.tbl_map_settings.id,1,
		case when 
			public.tbl_map_settings_backup.id in ('dev-map',
											'test-penetanguishene',
											'land-values-test-prod',
											'sample-config',
											'public_dev',
											'land-values-test',
											'local-config',
											'oro-test',
											'bwg-test',
											'customer_service_test',
											'zoning-innisfil-test',
											'clearview-test',
											'secure_dev',
											'severn-test',
											'orillia-test',
											'testing-innisfil',
											'app_track_dev',
											'secure_test',
											'test-map',
											'tay_dev',
											'mixed-content',
											'giswebdev_public',
											'testing-severn',
											'zoning-severn-test',
											'zoning-test') 
		then false else true end,
		public.tbl_map_settings.changed_date, 
		public.tbl_map_settings_backup.json
	FROM public.tbl_map_settings INNER JOIN 
	public.tbl_map_settings_backup on  public.tbl_map_settings.map_name = public.tbl_map_settings_backup.id;