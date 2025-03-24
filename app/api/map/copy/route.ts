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

    // Helper function to create roles string from user locations
    function createRolesString(locations: string[]): string {
      // Use a Set to ensure unique values
      const uniqueRoles = [...new Set(locations)];
      if (!uniqueRoles.includes("COUNTY OF SIMCOE")) {
        uniqueRoles.push("COUNTY OF SIMCOE");
      }
      return uniqueRoles.join(",");
    }

    // Parse the request body and extract the versionId
    const { versionId } = await req.json();

    // If no versionId provided, use the template ID
    const templateId = versionId || process.env.TEMPLATE_ID;
    if (!templateId) {
      return NextResponse.json({ error: "Template ID not found in environment variables" }, { status: 400 });
    }

    // Fetch the configuration for the specified version
    const existingConfig = await prisma.tbl_map_settings_json.findFirst({
      where: {
        OR: [
          { id: templateId },
          { parent_id: templateId, active: true }, // For template, get active version
        ],
      },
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

    // When copying from template, use a different naming convention
    async function generateUniqueMapName(baseName: string, isTemplate: boolean): Promise<string> {
      let newName = isTemplate ? "new-map" : `copy-of-${baseName}`;
      let counter = 1;

      while (true) {
        const existingMap = await prisma.tbl_map_settings.findFirst({
          where: { map_name: newName },
        });

        if (!existingMap) {
          return newName;
        }

        newName = isTemplate ? `new-map-${counter}` : `copy-of-${baseName}-${counter}`;
        counter++;
      }
    }

    const isTemplate = templateId === process.env.TEMPLATE_ID;

    // Create the new map record
    const newMap = await prisma.tbl_map_settings.create({
      data: {
        map_name: await generateUniqueMapName(existingMap.map_name || "new-map", isTemplate),
        changed_by: token.email || "unknown",
        is_default: false, // Never copy the is_default status
        is_secured: true, // Always secure copied maps
        allowed_roles: createRolesString(token.locations as string[]),
        editor_roles: createRolesString(token.locations as string[]),
        is_archived: false,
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
