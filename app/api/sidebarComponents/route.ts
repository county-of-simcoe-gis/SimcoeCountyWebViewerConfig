import { PrismaClient } from "@prisma/client";
import { NextResponse, NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
const prisma = new PrismaClient();
import { getToken } from "next-auth/jwt";

export async function GET(request: NextRequest) {
  try {
    const token = await getToken({ req: request });
    const { searchParams } = new URL(request.url);
    const componentType = searchParams.get("component_type");
    const isSecure = searchParams.get("is_secure");
    const isAdmin = (token?.roles as string[])?.includes("admin");
    const isCoSUser = (token?.locations as string[])?.includes("COUNTY OF SIMCOE");
    // Build where clause based on parameters
    const whereClause: Prisma.tbl_opengis_sidebar_componentsWhereInput = {};

    if (componentType) {
      whereClause.component_type = componentType;
    }

    if (isSecure !== null && isCoSUser && isAdmin) {
      whereClause.is_secure = isSecure === "true";
    }

    const components = await prisma.tbl_opengis_sidebar_components.findMany({
      where: whereClause,
    });

    return NextResponse.json(components);
  } catch (error) {
    console.error("Error fetching sidebar components:", error);
    return NextResponse.json({ error: "Failed to fetch sidebar components" }, { status: 500 });
  }
}
