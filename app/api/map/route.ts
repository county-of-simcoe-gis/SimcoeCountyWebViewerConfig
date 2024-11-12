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
    const result = await client.selectAllWithValuesWait("SELECT * FROM public.tbl_map_settings", []);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error fetching map configs:", (error as any).message, error);
    return NextResponse.json({ message: "Internal server error", error: (error as any).message }, { status: 500 });
  }
}
