import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Check both possible database URL sources
    const databaseUrl = process.env.DATABASE_URL || "";

    // Determine environment based on server URL
    const isProduction = databaseUrl.includes("gisdata.simcoe.ca");

    const env = isProduction ? "prod" : "dev";

    return NextResponse.json({ env }, { status: 200 });
  } catch (error) {
    console.error("Error checking environment:", error);
    return NextResponse.json({ error: "Failed to determine environment" }, { status: 500 });
  }
}
