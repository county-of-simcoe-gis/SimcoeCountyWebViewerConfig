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
  const { id } = params;

  if (!id) {
    return NextResponse.json({ error: "ID is required" }, { status: 400 });
  }

  try {
    const client = new PostgresClient();
    const result = await client.selectFirstWithValuesWait("SELECT * FROM public.tbl_map_settings WHERE id=$1", [id]);
    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error fetching map config:", (error as any).message, error);
    return NextResponse.json({ message: "Internal server error", error: (error as any).message }, { status: 500 });
  }
}
