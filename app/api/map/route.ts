import PostgresClient from "@/lib/postgresClient";
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function GET(req: NextRequest) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    console.log("Unauthorized: No token or locations found");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const client = new PostgresClient();
    const result = await client.selectAllWithValuesWait(
      "SELECT id, map_name, changed_date, changed_by, is_default, is_secured, allowed_roles, editor_roles, is_archived FROM public.tbl_map_settings",
      []
    );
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
    const client = new PostgresClient();

    // Insert new version
    const result = await client.insertOneWait(
      `INSERT INTO public.tbl_map_settings (
        map_name,
        changed_by,
        is_default,
        is_secured,
        allowed_roles,
        editor_roles,
        is_archived
      ) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        data.map_name,
        data.changed_by,
        data.is_default,
        data.is_secured,
        data.allowed_roles,
        data.editor_roles,
        data.is_archived || false, // provide default if not specified
      ]
    );
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error saving map config:", (error as any).message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
