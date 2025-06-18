import { type NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// PUT handler for unpublishing a version
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; version_id: string }> }
) {
  const resolvedParams = await params;
  const { id, version_id } = resolvedParams;

  const token = await getToken({ req: request });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!id || !version_id) {
    return NextResponse.json({ error: "Map ID and version ID are required" }, { status: 400 });
  }

  try {
    // Set the specified version to inactive (unpublish)
    const result = await prisma.tbl_map_settings_json.update({
      where: {
        id: version_id,
      },
      data: {
        active: false,
      },
    });

    if (!result) {
      return NextResponse.json({ error: "Version not found" }, { status: 404 });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error unpublishing version:", errorMessage);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
} 