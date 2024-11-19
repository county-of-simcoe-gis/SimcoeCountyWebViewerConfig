import PostgresClient from "@/lib/postgresClient";
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

interface Params {
  params: {
    id: string;
    version_id: string;
  };
}

export async function GET(req: NextRequest, { params }: Params) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    console.log("Unauthorized: No token or locations found");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let { version_id } = params;

  try {
    const client = new PostgresClient();
    const result = await client.selectFirstWithValuesWait(
      `SELECT id, parent_id, version, active, created_date, created_by, json
       FROM public.tbl_map_settings_json 
       WHERE id = $1
       ORDER BY version DESC
       LIMIT 1`,
      [version_id]
    );
    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error fetching map json:", (error as any).message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: Params) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await req.json();
    const client = new PostgresClient();

    // Get the latest version number for this parent_id
    const latestVersion = await client.selectFirstWithValuesWait(
      `SELECT version FROM public.tbl_map_settings_json 
       WHERE parent_id = $1 
       ORDER BY version DESC 
       LIMIT 1`,
      [params.id]
    );

    const newVersion = latestVersion ? latestVersion.version + 1 : 1;

    const result = await client.insertOneWait(
      `INSERT INTO public.tbl_map_settings_json (
        parent_id,
        version,
        active,
        created_by,
        json
      ) VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [
        params.id,
        newVersion,
        false, // new versions are inactive by default
        data.created_by,
        data.json,
      ]
    );
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error creating map json:", (error as any).message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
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

    // First, set all versions to inactive
    await client.updateOneWait(
      `UPDATE public.tbl_map_settings_json 
       SET active = false 
       WHERE parent_id = $1`,
      [id]
    );

    // Then set the specified version to active
    const result = await client.updateOneWait(
      `UPDATE public.tbl_map_settings_json 
       SET active = $1 
       WHERE id = $2 
       RETURNING *`,
      [data.active, data.id]
    );

    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error updating map json:", (error as any).message);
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
      `DELETE FROM public.tbl_map_settings_json 
       WHERE id = $1 
       RETURNING id, parent_id, version, active, created_date, created_by, json`,
      [id]
    );
    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error deleting map json:", (error as any).message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
