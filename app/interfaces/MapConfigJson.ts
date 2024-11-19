interface MapConfigJson {
  id: string; // uuid with default uuid_generate_v4()
  parent_id: string; // uuid, foreign key to tbl_map_settings.id
  version: number; // integer, default 1
  active: boolean; // boolean, default false
  created_date: Date; // timestamp with timezone, default NOW()
  created_by: string; // varchar(250)
  json: string; // text, NOT NULL
}

export type MapConfigJsonType = MapConfigJson;
