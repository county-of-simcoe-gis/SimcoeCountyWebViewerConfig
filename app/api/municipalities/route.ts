import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getToken } from "next-auth/jwt";
const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  const token = await getToken({ req: req });
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const municipalities = await prisma.tbl_municipality_lookup.findMany({
      select: {
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(municipalities, { status: 200 });
  } catch (error) {
    console.error("Error fetching municipalities:", error);
    return NextResponse.json({ error: "Error fetching municipalities" }, { status: 500 });
  }
}
