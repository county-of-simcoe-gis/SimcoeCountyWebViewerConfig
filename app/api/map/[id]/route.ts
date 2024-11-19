import PostgresClient from "@/lib/postgresClient";
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

interface Params {
  params: {
    id: string;
  };
}

export async function GET(req: NextRequest, { params }: Params) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    console.log("Unauthorized: No token or locations found");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let { id } = params;

  if (!id) {
    return NextResponse.json({ error: "ID is required" }, { status: 400 });
  }
  //"new" is a reserved map name and will load the configured template config instead
  if (id === "new") id = process.env.TEMPLATE_ID || id;

  try {
    const client = new PostgresClient();
    const result = await client.selectFirstWithValuesWait(
      `SELECT id, map_name, changed_date, changed_by, 
              is_default, is_secured, allowed_roles, 
              editor_roles, is_archived 
       FROM public.tbl_map_settings 
       WHERE id=$1`,
      [id]
    );
    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error fetching map config:", (error as any).message, error);
    return NextResponse.json({ message: "Internal server error", error: (error as any).message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: Params) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;
  const data = await req.json();

  try {
    const client = new PostgresClient();
    const result = await client.updateOneWait(
      `UPDATE public.tbl_map_settings SET 
        map_name = $1,
        changed_by = $2,
        is_default = $3,
        is_secured = $4,
        allowed_roles = $5,
        editor_roles = $6,
        is_archived = $7,
        changed_date = NOW()
      WHERE id = $8 RETURNING *`,
      [data.map_name, data.changed_by, data.is_default, data.is_secured, data.allowed_roles, data.editor_roles, data.is_archived, id]
    );
    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error updating map config:", (error as any).message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = params;

  try {
    const client = new PostgresClient();
    const result = await client.deleteOneWait(
      `DELETE FROM public.tbl_map_settings 
       WHERE id = $1 
       RETURNING id, map_name, changed_date, changed_by, 
                 is_default, is_secured, allowed_roles, 
                 editor_roles, is_archived`,
      [id]
    );
    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error deleting map config:", (error as any).message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
