interface MapConfig {
  id: string; // uuid with default uuid_generate_v4()
  map_name: string; // varchar(250)
  changed_date: Date; // timestamp with timezone, default NOW()
  changed_by: string; // varchar(500)
  is_default: boolean; // boolean, default false
  is_secured: boolean; // boolean, default false
  allowed_roles: string; // text
  editor_roles: string; // text
  is_archived: boolean; // boolean, default false
  description: string; // text
}

export type MapConfigType = MapConfig;
