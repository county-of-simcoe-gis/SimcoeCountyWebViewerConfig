interface SecuritySettings {
  is_secured: boolean; // boolean, default false
  allowed_roles: string; // text
  editor_roles: string; // text
}

export type SecuritySettingsType = SecuritySettings;
