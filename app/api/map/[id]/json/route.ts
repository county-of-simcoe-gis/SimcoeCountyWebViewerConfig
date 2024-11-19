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
  const { id } = params;

  try {
    const client = new PostgresClient();
    const result = await client.selectAllWithValuesWait(
      `SELECT id, parent_id, version, active, created_date, created_by, json
       FROM public.tbl_map_settings_json 
       WHERE parent_id = $1
       ORDER BY version DESC`,
      [id]
    );

    if (!result || result.length === 0) {
      return NextResponse.json({ error: "No versions found" }, { status: 404 });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error fetching map json versions:", (error as any).message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
