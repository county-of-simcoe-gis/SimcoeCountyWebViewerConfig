import { NextResponse } from "next/server";

export async function GET() {
  try {
    const isProduction = process.env.APP_ENV === "prod";

    const env = isProduction ? "prod" : "dev";

    return NextResponse.json({ env }, { status: 200 });
  } catch (error) {
    console.error("Error checking environment:", error);
    return NextResponse.json({ error: "Failed to determine environment" }, { status: 500 });
  }
}
