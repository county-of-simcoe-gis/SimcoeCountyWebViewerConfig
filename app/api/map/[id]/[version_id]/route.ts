import { PrismaClient } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

interface Params {
  params: {
    id: string;
    version_id: string;
  };
}

const prisma = new PrismaClient();

export async function GET(req: NextRequest, { params }: Params) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    console.log("Unauthorized: No token or locations found");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!params) {
    return NextResponse.json({ error: "Params are required" }, { status: 400 });
  }
  const { version_id } = params;

  try {
    const result = await prisma.tbl_map_settings_json.findFirst({
      where: {
        id: version_id,
      },
      orderBy: {
        version: "desc",
      },
    });

    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error fetching map json:", (error as any).message); // eslint-disable-line @typescript-eslint/no-explicit-any  
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// export async function POST(req: NextRequest, { params }: Params) {
//   const token = await getToken({ req: req });
//   if (!token || !(token.locations as string[])) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
//   }

//   try {
//     const data = await req.json();

//     // Get the latest version number for this parent_id
//     const latestVersion = await prisma.tbl_map_settings_json.findFirst({
//       where: {
//         parent_id: params.id,
//       },
//       orderBy: {
//         version: "desc",
//       },
//       select: {
//         version: true,
//       },
//     });

//     const newVersion = latestVersion ? latestVersion.version + 1 : 1;

//     const result = await prisma.tbl_map_settings_json.create({
//       data: {
//         parent_id: params.id,
//         version: newVersion,
//         active: false,
//         created_by: data.created_by,
//         json: data.json,
//       },
//     });

//     return NextResponse.json(result, { status: 201 });
//   } catch (error) {
//     console.error("Error creating map json:", (error as any).message);
//     return NextResponse.json({ error: "Internal server error" }, { status: 500 });
//   }
// }

export async function PUT(req: NextRequest, { params }: Params) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, version_id } = await params; // Ensure these are valid
  if (!id || !version_id) return NextResponse.json({ error: "Internal server error" }, { status: 500 });

  try {
    // Using transaction to ensure both updates happen together
    const result = await prisma.$transaction(async (tx) => {
      // First, set all versions to inactive
      await tx.tbl_map_settings_json.updateMany({
        where: {
          parent_id: id,
        },
        data: {
          active: false,
        },
      });

      // Then set the specified version to active
      return await tx.tbl_map_settings_json.update({
        where: {
          id: version_id,
        },
        data: {
          active: true,
        },
      });
    });

    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error updating map json:", (error as any).message); // eslint-disable-line @typescript-eslint/no-explicit-any  
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  const token = await getToken({ req: req });
  if (!token || !(token.locations as string[])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!params) {
    return NextResponse.json({ error: "Params are required" }, { status: 400 });
  }
  const { id } = await params;

  try {
    const result = await prisma.tbl_map_settings_json.delete({
      where: {
        id: id,
      },
    });

    if (!result) return NextResponse.json({ error: "Not Found" }, { status: 404 });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error deleting map json:", (error as any).message); // eslint-disable-line @typescript-eslint/no-explicit-any  
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
