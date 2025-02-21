import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server'
import { Prisma } from '@prisma/client';
const prisma = new PrismaClient();

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const componentType = searchParams.get('component_type')
        const isSecure = searchParams.get('is_secure')

        // Build where clause based on parameters
        const whereClause: Prisma.tbl_opengis_sidebar_componentsWhereInput = {}
        
        if (componentType) {
            whereClause.component_type = componentType
        }
        
        if (isSecure !== null) {
            whereClause.is_secure = isSecure === 'true'
        }

        const components = await prisma.tbl_opengis_sidebar_components.findMany({
            where: whereClause
        })

        return NextResponse.json(components)
    } catch (error) {
        console.error('Error fetching sidebar components:', error)
        return NextResponse.json(
            { error: 'Failed to fetch sidebar components' },
            { status: 500 }
        )
    }
}
