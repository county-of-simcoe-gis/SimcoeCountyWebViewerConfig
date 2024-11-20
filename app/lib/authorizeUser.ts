import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export async function AuthorizeUser(groups: string[]) {
  const allowedGroups: string[] = [];
  const allowedLocations: string[] = [];
  const appId = process.env.AZURE_AD_CLIENT_ID;

  try {
    const result = await prisma.security_roles.findMany({
      where: {
        AND: [{ azure_ad_tenant_id: process.env.AZURE_AD_TENANT_ID }, { azure_ad_group_id: { in: groups } }],
      },
    });

    result.forEach((record) => {
      if (record.azure_ad_app_id === appId) {
        allowedGroups.push(record.name);
      } else {
        allowedLocations.push(record.name);
      }
    });

    return { roles: allowedGroups, locations: allowedLocations };
  } catch (error) {
    console.log(error);
    return { roles: [], locations: [] };
  }
}
