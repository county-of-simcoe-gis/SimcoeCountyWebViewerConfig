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
    const result = await prisma.tbl_map_settings.findMany({
      select: {
        id: true,
        map_name: true,
        changed_date: true,
        changed_by: true,
        is_default: true,
        is_secured: true,
        allowed_roles: true,
        editor_roles: true,
        is_archived: true,
      },
    });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.log("Error fetching map configs:", error);
    return NextResponse.json({ message: "Internal server error", error: (error as any).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await req.json();
    const result = await prisma.tbl_map_settings.create({
      data: {
        map_name: data.map_name,
        changed_by: data.changed_by,
        is_default: data.is_default,
        is_secured: data.is_secured,
        allowed_roles: data.allowed_roles,
        editor_roles: data.editor_roles,
        is_archived: data.is_archived || false,
      },
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error saving map config:", (error as any).message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
