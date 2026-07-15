import { NextRequest, NextResponse } from 'next/server';
import { prisma, isDbConnected } from '@/lib/db';
import { mockDb } from '@/lib/mockDb';

// GET /api/assets
export async function GET(request: NextRequest) {
  try {
    const hasDb = await isDbConnected();

    if (hasDb) {
      const dbAssets = await prisma.asset.findMany({
        include: {
          allocations: {
            where: { returnedAt: null },
            include: {
              user: {
                select: { name: true }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
      
      const formatted = dbAssets.map((asset: any) => ({
        ...asset,
        purchaseDate: asset.purchaseDate.toISOString().split('T')[0],
        ownerName: asset.allocations[0]?.user?.name || null
      }));
      return NextResponse.json(formatted);
    } else {
      // Fallback
      return NextResponse.json(mockDb.getAssets());
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Internal Server Error', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/assets
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, serialNumber, category, location, value, purchaseDate } = body;

    if (!name || !serialNumber || !category || !location || !value || !purchaseDate) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const hasDb = await isDbConnected();

    if (hasDb) {
      // Check for duplicate serial
      const duplicate = await prisma.asset.findUnique({
        where: { serialNumber }
      });

      if (duplicate) {
        return NextResponse.json({ error: 'Serial number already registered' }, { status: 409 });
      }

      const newAsset = await prisma.asset.create({
        data: {
          name,
          serialNumber,
          categoryId: category,
          departmentId: location || null,
          value: parseFloat(value),
          purchaseDate: new Date(purchaseDate),
          status: 'AVAILABLE',
        }
      });
      return NextResponse.json(newAsset, { status: 201 });
    } else {
      // Fallback
      const mockResult = mockDb.createAsset({
        name,
        serialNumber,
        category,
        location,
        value: parseFloat(value),
        purchaseDate,
        status: 'AVAILABLE',
        ownerId: null,
      });
      return NextResponse.json(mockResult, { status: 201 });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Internal Server Error', details: error.message },
      { status: 500 }
    );
  }
}
