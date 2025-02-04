import { PrismaClient } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; version_id: string }> }
) {

  const { id } = await params;
  const token = await getToken({ req: request });
  if (!token || !(token.locations as string[])) {
    console.log("Unauthorized: No token or locations found");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!params) {
    return NextResponse.json({ error: "Params are required" }, { status: 400 });
  }

  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }
  try {
    const result = await prisma.tbl_map_settings_json.findMany({
      where: {
        parent_id: id,
      },
      orderBy: {
        version: "desc",
      },
      select: {
        id: true,
        parent_id: true,
        version: true,
        active: true,
        created_date: true,
        created_by: true,
        json: true,
      },
    });

    if (!result || result.length === 0) {
      return NextResponse.json({ error: "No versions found" }, { status: 404 });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error("Error fetching map json versions:", errorMessage);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    console.log("Unauthorized: No token or locations found");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { parent_id, json } = await req.json();

    // Get the latest version number
    const latestVersion = await prisma.tbl_map_settings_json.findFirst({
      where: { parent_id },
      orderBy: { version: "desc" },
      select: { version: true },
    });

    const newVersion = (latestVersion?.version || 0) + 1;

    // Create new version
    const result = await prisma.tbl_map_settings_json.create({
      data: {
        parent_id,
        json,
        active: false,
        version: newVersion,
        created_by: token.email as string,
      },
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error("Error creating map json version:", errorMessage);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
