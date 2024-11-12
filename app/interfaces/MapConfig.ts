interface MapConfig {
  id: string;
  json: string;
  date_created: Date;
  is_default: boolean;
  is_secured: boolean;
  allowed_roles: string;
  name: string;
  version: number;
  published: boolean;
  editor_roles: string;
  author: string;
  version_id: string;
}

export type MapConfigType = MapConfig;
