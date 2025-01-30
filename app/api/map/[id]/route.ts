import { PrismaClient } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

interface Params {
  params: {
    id: string;
  };
}

// Initialize Prisma client
const prisma = new PrismaClient();

export async function GET(req: NextRequest, { params }: Params) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    console.log("Unauthorized: No token or locations found");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!params) {
    return NextResponse.json({ error: "Params are required" }, { status: 400 });
  }
  let { id } = await params;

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
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error("Error fetching map config:", errorMessage, error);
    return NextResponse.json({ message: "Internal server error", error: errorMessage }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: Params) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!params) {
    return NextResponse.json({ error: "Params are required" }, { status: 400 });
  }
  const { id } = await params;
  const data = await req.json();

  try {
    const result = await prisma.tbl_map_settings.update({
      where: { id },
      data: {
        map_name: data.map_name,
        changed_by: data.changed_by,
        is_default: data.is_default,
        is_secured: data.is_secured,
        allowed_roles: data.allowed_roles,
        editor_roles: data.editor_roles,
        is_archived: data.is_archived,
        changed_date: new Date(),
      },
    });

    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error("Error updating map config:", errorMessage);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!params) {
    return NextResponse.json({ error: "Params are required" }, { status: 400 });
  }
  const { id } = await params;

  try {
    const result = await prisma.tbl_map_settings.delete({
      where: { id },
    });

    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error("Error deleting map config:", errorMessage);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
