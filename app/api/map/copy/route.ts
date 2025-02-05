import { PrismaClient } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    // Check authentication and permissions
    const token = await getToken({ req });
    if (!token || !(token.locations as string[])) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse the request body and extract the versionId
    const { versionId } = await req.json();
    if (!versionId) {
      return NextResponse.json({ error: "versionId is required" }, { status: 400 });
    }

    // Fetch the configuration for the specified version
    const existingConfig = await prisma.tbl_map_settings_json.findUnique({
      where: { id: versionId },
    });

    if (!existingConfig) {
      return NextResponse.json({ error: "Map configuration not found" }, { status: 404 });
    }

    // Fetch the configuration for the specified version
    const existingMap = await prisma.tbl_map_settings.findUnique({
      where: { id: existingConfig.parent_id },
    });
    if (!existingMap) {
      return NextResponse.json({ error: "Map configuration not found" }, { status: 404 });
    }
    // Create the new map record using data from the existing JSON.
    const newMap = await prisma.tbl_map_settings.create({
      data: {
        map_name: existingMap.map_name,
        changed_by: existingMap.changed_by,
        is_default: existingMap.is_default,
        is_secured: existingMap.is_secured,
        allowed_roles: existingMap.allowed_roles,
        editor_roles: existingMap.editor_roles,
        is_archived: existingMap.is_archived ?? false,
      },
    });

    // Use the new parent ID to create the tbl_map_settings_json record.
    // Optionally, you might update the JSON payload here,
    // e.g., to indicate that this is a copied configuration.
    const newMapConfig = await prisma.tbl_map_settings_json.create({
      data: {
        parent_id: newMap.id,
        version: 1,
        active: false,
        created_by: token.email || "unknown",
        json: existingConfig.json,
      },
    });

    return NextResponse.json(newMapConfig, { status: 201 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error saving map config:", errorMessage);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
