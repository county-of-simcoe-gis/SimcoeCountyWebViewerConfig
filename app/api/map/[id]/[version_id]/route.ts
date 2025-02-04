// import { PrismaClient } from "@prisma/client";
import { type NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// GET handler
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; version_id: string }> }
) {

  const { id, version_id } = await params;

  const token = await getToken({ req: request });
  if (!token || !(token.locations as string[])) {
    console.log("Unauthorized: No token or locations found");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await prisma.tbl_map_settings_json.findFirst({
      where: {
        id: version_id,
        tbl_map_settings: {
          id,
        },
      },
      orderBy: {
        version: "desc",
      },
      include: {
        tbl_map_settings: true,
      },
    });

    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error fetching map json:", errorMessage);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PUT handler
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; version_id: string }> }
) {
  const resolvedParams = await params; // Await the params
  const { id, version_id } = resolvedParams;

  const token = await getToken({ req: request });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!id || !version_id)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });

  try {
    const result = await prisma.$transaction(async (tx) => {
      // First, set all versions to inactive
      await tx.tbl_map_settings_json.updateMany({
        where: {
          parent_id: id,
        },
        data: {
          active: false,
        },
      });

      // Then set the specified version to active
      return await tx.tbl_map_settings_json.update({
        where: {
          id: version_id,
        },
        data: {
          active: true,
        },
      });
    });

    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error updating map json:", errorMessage);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE handler
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; version_id?: string }> }
) {
  const resolvedParams = await params; // Await the params
  const { id } = resolvedParams;

  const token = await getToken({ req: request });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!id) {
    return NextResponse.json({ error: "Params are required" }, { status: 400 });
  }

  try {
    const result = await prisma.tbl_map_settings_json.delete({
      where: {
        id,
      },
    });

    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error deleting map json:", errorMessage);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
