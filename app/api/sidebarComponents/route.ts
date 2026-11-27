import { PrismaClient } from "@prisma/client";
import { NextResponse, NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const componentType = searchParams.get("component_type");
    // Build where clause based on parameters
    const whereClause: Prisma.tbl_opengis_sidebar_componentsWhereInput = {};

    if (componentType) {
      whereClause.component_type = componentType;
    }

    whereClause.is_secure = false;

    const components = await prisma.tbl_opengis_sidebar_components.findMany({
      where: whereClause,
    });

    return NextResponse.json(components);
  } catch (error) {
    console.error("Error fetching sidebar components:", error);
    return NextResponse.json({ error: "Failed to fetch sidebar components" }, { status: 500 });
  }
}
