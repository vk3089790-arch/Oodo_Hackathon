import { NextRequest, NextResponse } from 'next/server';
import { prisma, isDbConnected } from '@/lib/db';
import { mockDb } from '@/lib/mockDb';

// GET /api/bookings
export async function GET(request: NextRequest) {
  try {
    const hasDb = await isDbConnected();

    if (hasDb) {
      const dbBookings = await prisma.booking.findMany({
        include: {
          asset: { select: { name: true } },
          user: { select: { name: true } }
        },
        orderBy: { createdAt: 'desc' }
      });

      const formatted = dbBookings.map((b: any) => ({
        ...b,
        assetName: b.asset.name,
        userName: b.user.name,
        startDate: b.startDate.toISOString(),
        endDate: b.endDate.toISOString(),
        createdAt: b.createdAt.toISOString()
      }));

      return NextResponse.json(formatted);
    } else {
      return NextResponse.json(mockDb.getBookings());
    }
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}

// POST /api/bookings
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { assetId, userId, startDate, endDate, purpose, status } = body;

    if (!assetId || !userId || !startDate || !endDate || !purpose) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const hasDb = await isDbConnected();

    if (hasDb) {
      // Conflict Check: APPROVED bookings overlapping dates
      const overlaps = await prisma.booking.findMany({
        where: {
          assetId,
          status: 'APPROVED',
          AND: [
            { startDate: { lte: new Date(endDate) } },
            { endDate: { gte: new Date(startDate) } }
          ]
        }
      });

      if (overlaps.length > 0) {
        return NextResponse.json({ error: 'This asset is already booked for the selected dates.' }, { status: 409 });
      }

      // Check maintenance status of target asset
      const targetAsset = await prisma.asset.findUnique({ where: { id: assetId } });
      if (targetAsset?.status === 'UNDER_MAINTENANCE') {
        return NextResponse.json({ error: 'Asset is currently undergoing maintenance.' }, { status: 400 });
      }

      const newBooking = await prisma.booking.create({
        data: {
          assetId,
          userId,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          purpose,
          status: status || 'PENDING'
        }
      });

      // Update asset status
      if (newBooking.status === 'APPROVED') {
        await prisma.asset.update({
          where: { id: assetId },
          data: { status: 'BOOKED' }
        });
      }

      return NextResponse.json(newBooking, { status: 201 });
    } else {
      // Fallback
      try {
        const mockResult = mockDb.createBooking({
          assetId,
          userId,
          startDate,
          endDate,
          purpose,
          status: status || 'PENDING'
        });
        return NextResponse.json(mockResult, { status: 201 });
      } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 409 });
      }
    }
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error', details: error.message }, { status: 500 });
  }
}
