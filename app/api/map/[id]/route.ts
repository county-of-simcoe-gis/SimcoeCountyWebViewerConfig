import { PrismaClient } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

// Initialize Prisma client
const prisma = new PrismaClient();

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string; version_id: string }> }) {
  let { id } = await params;
  const token = await getToken({ req: request });
  if (!token || !(token.locations as string[])) {
    console.log("Unauthorized: No token or locations found");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!params) {
    return NextResponse.json({ error: "Params are required" }, { status: 400 });
  }

  if (!id) {
    return NextResponse.json({ error: "ID is required" }, { status: 400 });
  }
  if (id === "new") id = process.env.TEMPLATE_ID || id;

  try {
    const result = await prisma.tbl_map_settings.findUnique({
      where: { id },
    });

    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error fetching map config:", errorMessage, error);
    return NextResponse.json({ message: "Internal server error", error: errorMessage }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string; version_id: string }> }) {
  const { id } = await params;
  const token = await getToken({ req: request });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!params) {
    return NextResponse.json({ error: "Params are required" }, { status: 400 });
  }

  const data = await request.json();

  try {
    const result = await prisma.tbl_map_settings.update({
      where: { id },
      data: {
        map_name: data.map_name,
        is_default: data.is_default,
        is_secured: data.is_secured,
        allowed_roles: data.allowed_roles,
        editor_roles: data.editor_roles,
        is_archived: data.is_archived,
        changed_by: (token.email as string) || data.changed_by,
        changed_date: new Date(),
        description: data.description,
      },
    });

    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error updating map config:", errorMessage);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string; version_id: string }> }) {
  const { id } = await params;
  const token = await getToken({ req: request });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  // Check if user has admin role and proper location permissions
  const userLocations = token.locations as string[];
  const userRoles = token.roles as string[];
  const hasAdminRole = userRoles.includes("admin");
  const hasCountyAccess = userLocations.includes("COUNTY OF SIMCOE");
  let hasEditorAccess = hasCountyAccess;
  try {
    //Skip editor access is user has CoS access
    if (!hasEditorAccess) {
      // Get the map settings to check editor_roles
      const mapSettings = await prisma.tbl_map_settings.findUnique({
        where: { id },
        select: { editor_roles: true },
      });

      if (!mapSettings) {
        return NextResponse.json({ error: "Not Found" }, { status: 404 });
      }
      hasEditorAccess = userLocations.some((loc) => mapSettings.editor_roles?.includes(loc));
    }
    // Check if user has required permissions
    if (!hasEditorAccess) {
      return NextResponse.json({ error: "Unauthorized - Insufficient permissions" }, { status: 403 });
    }

    if (hasAdminRole && hasCountyAccess) {
      // Admin can perform actual deletion
      await prisma.tbl_map_settings_json.deleteMany({
        where: { parent_id: id },
      });

      const result = await prisma.tbl_map_settings.delete({
        where: { id },
      });

      if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
      return NextResponse.json(result, { status: 200 });
    } else {
      const mapSettings = await prisma.tbl_map_settings.findUnique({
        where: { id },
        select: { map_name: true },
      });
      // Non-admin users will archive instead of delete
      // First update all associated JSON records to set active = false
      await prisma.tbl_map_settings_json.updateMany({
        where: { parent_id: id },
        data: { active: false },
      });

      // Then mark the map settings as archived
      const result = await prisma.tbl_map_settings.update({
        where: { id },
        data: { map_name: `${mapSettings?.map_name}_archived_${id}`, is_archived: true, changed_by: (token.email as string) || "system", changed_date: new Date() },
      });

      if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
      return NextResponse.json(result, { status: 200 });
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error processing map config:", errorMessage);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
