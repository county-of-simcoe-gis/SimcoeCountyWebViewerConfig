import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
export async function AuthorizeUser(groups: string[]) {
  let allowedGroups: String[] = [];
  let allowedLocations: String[] = [];
  const appId = process.env.AZURE_AD_CLIENT_ID;
  try {
    const result = await prisma.$queryRaw`
    SELECT * FROM public.usp_get_security_roles(${process.env.AZURE_AD_TENANT_ID}, ${appId})
  `;
    result?.forEach((record) => {
      if (groups.includes(record.azure_ad_group_id)) {
        if (record.azure_ad_app_id) allowedGroups.push(record.name);
        else allowedLocations.push(record.name);
      }
    });
    return { roles: allowedGroups, locations: allowedLocations };
  } catch (error) {
    console.log(error);
    return { roles: [], locations: [] };
  }
}
