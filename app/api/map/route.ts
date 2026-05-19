import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    console.log("Unauthorized: No token or locations found");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const userLocations = token.locations as string[];
    // Filter out COUNTY OF SIMCOE for testing
    // const userLocations = (token.locations as string[]).filter((loc) => loc !== "COUNTY OF SIMCOE");

    // If user has COUNTY OF SIMCOE access, return all records
    const hasCountyAccess = userLocations.includes("COUNTY OF SIMCOE");

    const result = await prisma.tbl_map_settings.findMany({
      where: hasCountyAccess
        ? {}
        : {
            OR: userLocations.map((location) => ({
              editor_roles: {
                contains: location,
              },
            })),
          },
      select: {
        id: true,
        map_name: true,
        changed_date: true,
        changed_by: true,
        is_default: true,
        is_secured: true,
        is_advertised: true,
        is_archived: true,
        description: true,
        tbl_map_settings_json: {
          select: {
            id: true,
            active: true,
            version: true,
          },
        },
      },
    });

    // Transform the result to include version information
    const transformedResult = result.map((map) => ({
      id: map.id,
      map_name: map.map_name,
      changed_date: map.changed_date,
      changed_by: map.changed_by,
      is_default: map.is_default,
      is_secured: map.is_secured,
      is_advertised: map.is_advertised,
      is_archived: map.is_archived,
      description: map.description,
      has_active_version: map.tbl_map_settings_json.some((version) => version.active),
      total_versions: map.tbl_map_settings_json.length,
      active_version_count: map.tbl_map_settings_json.filter((version) => version.active).length,
    }));

    return NextResponse.json(transformedResult, { status: 200 });
  } catch (error) {
    console.log("Error fetching map configs:", error);
    return NextResponse.json({ message: "Internal server error", error: (error as unknown as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await req.json();
    const userLocations = token.locations as string[];

    // Create roles string from user locations and ensure COUNTY OF SIMCOE is included
    const roles = [...userLocations];
    if (!roles.includes("COUNTY OF SIMCOE")) {
      roles.push("COUNTY OF SIMCOE");
    }
    const rolesString = roles.join(",");

    const result = await prisma.tbl_map_settings.create({
      data: {
        map_name: data.map_name,
        changed_by: data.changed_by,
        is_default: data.is_default,
        is_secured: data.is_secured,
        is_advertised: data.is_advertised ?? true,
        allowed_roles: rolesString,
        editor_roles: rolesString,
        is_archived: data.is_archived || false,
        description: data.description,
      },
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error saving map config:", errorMessage);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
