import PostgresClient from "@/lib/postgresClient";
export async function AuthorizeUser(groups: string[]) {
  let allowedGroups: String[] = [];
  let allowedLocations: String[] = [];
  const appId = process.env.AZURE_AD_CLIENT_ID;
  const client = new PostgresClient();
  try {
    const result = await client.selectAllWithValuesWait("SELECT * FROM public.usp_get_security_roles($1,$2)", [process.env.AZURE_AD_TENANT_ID, appId]);
    result?.forEach((record) => {
      if (groups.includes(record.azure_ad_group_id)) {
        if (record.azure_ad_app_id === appId) allowedGroups.push(record.name);
        else allowedLocations.push(record.name);
      }
    });
    return { roles: allowedGroups, locations: allowedLocations };
  } catch (error) {
    console.log(error);
    return { roles: [], locations: [] };
  }
}
