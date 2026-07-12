'use server';

import { prisma, isDbConnected } from './db';
import { mockDb, Asset, Booking, MaintenanceOrder, AuditLog, Notification, AIRecommendation } from './mockDb';

// Helper to safely format dates for Prisma
const toPrismaDate = (dateStr: string) => new Date(dateStr);

// ==========================================
// ASSET ACTIONS
// ==========================================

export async function getAssetsAction(): Promise<Asset[]> {
  try {
    const hasDb = await isDbConnected();
    if (hasDb) {
      const dbAssets = await prisma.asset.findMany({
        include: {
          category: { select: { name: true } },
          department: { select: { name: true } },
          allocations: {
            where: { returnedAt: null },
            include: { user: { select: { name: true } } }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
      return dbAssets.map((a: any) => ({
        id: a.id,
        name: a.name,
        serialNumber: a.serialNumber,
        category: a.category?.name || 'Uncategorized',
        status: a.status as any,
        location: a.department?.name || 'Main Office',
        value: a.value,
        purchaseDate: a.purchaseDate.toISOString().split('T')[0],
        ownerId: a.allocations[0]?.userId || null,
        ownerName: a.allocations[0]?.user?.name || null
      }));
    }
  } catch (error) {
    console.error('getAssetsAction database error:', error);
  }
  return mockDb.getAssets();
}

export async function createAssetAction(data: {
  name: string;
  serialNumber: string;
  category: string;
  location: string;
  value: number;
  purchaseDate: string;
}): Promise<Asset> {
  try {
    const hasDb = await isDbConnected();
    if (hasDb) {
      // Find or create category
      let dbCategory = await prisma.assetCategory.findUnique({
        where: { name: data.category }
      });
      if (!dbCategory) {
        dbCategory = await prisma.assetCategory.create({
          data: {
            name: data.category,
            code: data.category.substring(0, 3).toUpperCase() + '-' + Math.floor(Math.random() * 100),
          }
        });
      }

      // Find or create department
      let dbDept = await prisma.department.findUnique({
        where: { name: data.location }
      });
      if (!dbDept) {
        dbDept = await prisma.department.create({
          data: {
            name: data.location,
            code: data.location.substring(0, 3).toUpperCase() + '-' + Math.floor(Math.random() * 100),
          }
        });
      }

      const newAsset = await prisma.asset.create({
        data: {
          name: data.name,
          serialNumber: data.serialNumber,
          categoryId: dbCategory.id,
          departmentId: dbDept.id,
          value: data.value,
          purchaseDate: toPrismaDate(data.purchaseDate),
          status: 'AVAILABLE'
        }
      });

      // Log audit
      await logAuditAction('usr-admin', 'CREATE_ASSET', `Registered new asset ${data.name} (SN: ${data.serialNumber}) via Prisma.`);

      return {
        id: newAsset.id,
        name: newAsset.name,
        serialNumber: newAsset.serialNumber,
        category: data.category,
        location: data.location,
        value: newAsset.value,
        purchaseDate: data.purchaseDate,
        status: 'AVAILABLE',
        ownerId: null,
      };
    }
  } catch (error) {
    console.error('createAssetAction database error:', error);
  }
  return mockDb.createAsset({ ...data, status: 'AVAILABLE', ownerId: null });
}

export async function deleteAssetAction(id: string): Promise<boolean> {
  try {
    const hasDb = await isDbConnected();
    if (hasDb) {
      await prisma.asset.update({
        where: { id },
        data: { status: 'DISPOSED' }
      });
      await logAuditAction('usr-admin', 'RETIRE_ASSET', `Retired asset ID ${id} in database.`);
      return true;
    }
  } catch (error) {
    console.error('deleteAssetAction database error:', error);
  }
  return mockDb.deleteAsset(id);
}

// ==========================================
// BOOKING ACTIONS
// ==========================================

export async function getBookingsAction(): Promise<Booking[]> {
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
      return dbBookings.map((b: any) => ({
        id: b.id,
        assetId: b.assetId,
        assetName: b.asset?.name || 'Unknown',
        userId: b.userId,
        userName: b.user?.name || 'Unknown User',
        startDate: b.startDate.toISOString(),
        endDate: b.endDate.toISOString(),
        purpose: b.purpose,
        status: b.status as any,
        createdAt: b.createdAt.toISOString()
      }));
    }
  } catch (error) {
    console.error('getBookingsAction database error:', error);
  }
  return mockDb.getBookings();
}

export async function createBookingAction(data: {
  assetId: string;
  userId: string;
  startDate: string;
  endDate: string;
  purpose: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
}): Promise<Booking> {
  try {
    const hasDb = await isDbConnected();
    if (hasDb) {
      // Overlap Check
      const overlaps = await prisma.booking.findMany({
        where: {
          assetId: data.assetId,
          status: 'APPROVED',
          AND: [
            { startDate: { lte: toPrismaDate(data.endDate) } },
            { endDate: { gte: toPrismaDate(data.startDate) } }
          ]
        }
      });
      if (overlaps.length > 0) {
        throw new Error('This asset is already booked for the selected dates in Database.');
      }

      const newBooking = await prisma.booking.create({
        data: {
          assetId: data.assetId,
          userId: data.userId,
          startDate: toPrismaDate(data.startDate),
          endDate: toPrismaDate(data.endDate),
          purpose: data.purpose,
          status: data.status as any
        },
        include: {
          asset: { select: { name: true } },
          user: { select: { name: true } }
        }
      });

      if (newBooking.status === 'APPROVED') {
        await prisma.asset.update({
          where: { id: data.assetId },
          data: { status: 'BOOKED' }
        });
      }

      await logAuditAction(data.userId, 'BOOK_ASSET', `Created resource reservation for asset ID ${data.assetId}.`);

      return {
        id: newBooking.id,
        assetId: newBooking.assetId,
        assetName: newBooking.asset?.name || 'Unknown',
        userId: newBooking.userId,
        userName: newBooking.user?.name || 'Unknown',
        startDate: data.startDate,
        endDate: data.endDate,
        purpose: newBooking.purpose,
        status: data.status,
        createdAt: newBooking.createdAt.toISOString()
      };
    }
  } catch (error: any) {
    console.error('createBookingAction database error:', error);
    throw error;
  }
  return mockDb.createBooking(data);
}

export async function updateBookingStatusAction(
  id: string,
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED',
  actorId: string
): Promise<Booking | null> {
  try {
    const hasDb = await isDbConnected();
    if (hasDb) {
      const updated = await prisma.booking.update({
        where: { id },
        data: { status: status as any },
        include: { asset: true, user: true }
      });

      if (status === 'APPROVED') {
        await prisma.asset.update({
          where: { id: updated.assetId },
          data: { status: 'BOOKED' }
        });
      } else if (status === 'COMPLETED' || status === 'REJECTED') {
        await prisma.asset.update({
          where: { id: updated.assetId },
          data: { status: 'AVAILABLE' }
        });
      }

      await logAuditAction(actorId, 'UPDATE_BOOKING_STATUS', `Modified status of booking ID ${id} to ${status}.`);

      return {
        id: updated.id,
        assetId: updated.assetId,
        assetName: updated.asset?.name || 'Unknown',
        userId: updated.userId,
        userName: updated.user?.name || 'Unknown',
        startDate: updated.startDate.toISOString(),
        endDate: updated.endDate.toISOString(),
        purpose: updated.purpose,
        status: status,
        createdAt: updated.createdAt.toISOString()
      };
    }
  } catch (error) {
    console.error('updateBookingStatusAction database error:', error);
  }
  return mockDb.updateBookingStatus(id, status, actorId);
}

// ==========================================
// MAINTENANCE ACTIONS
// ==========================================

export async function getMaintenanceOrdersAction(): Promise<MaintenanceOrder[]> {
  try {
    const hasDb = await isDbConnected();
    if (hasDb) {
      const dbOrders = await prisma.maintenanceRequest.findMany({
        include: {
          asset: { select: { name: true } },
          assignee: { select: { name: true } }
        },
        orderBy: { scheduledDate: 'asc' }
      });
      return dbOrders.map((o: any) => ({
        id: o.id,
        assetId: o.assetId,
        assetName: o.asset?.name || 'Unknown Asset',
        assignedToId: o.assigneeId || null,
        assignedToName: o.assignee?.name || 'Unassigned',
        title: o.title,
        description: o.description,
        priority: o.priority === 'PENDING' ? 'MEDIUM' : 'HIGH', // adapt schema properties
        status: o.status === 'PENDING' ? 'OPEN' : o.status === 'IN_PROGRESS' ? 'IN_PROGRESS' : 'RESOLVED',
        cost: o.cost,
        scheduledDate: o.scheduledDate.toISOString(),
        completedDate: o.completedDate ? o.completedDate.toISOString() : null,
        createdAt: o.createdAt.toISOString()
      }));
    }
  } catch (error) {
    console.error('getMaintenanceOrdersAction database error:', error);
  }
  return mockDb.getMaintenanceOrders();
}

export async function createMaintenanceAction(data: {
  assetId: string;
  assignedToId: string;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  scheduledDate: string;
}): Promise<MaintenanceOrder> {
  try {
    const hasDb = await isDbConnected();
    if (hasDb) {
      const newOrder = await prisma.maintenanceRequest.create({
        data: {
          assetId: data.assetId,
          creatorId: 'usr-admin', // Default creator
          assigneeId: data.assignedToId || null,
          title: data.title,
          description: data.description,
          status: 'PENDING',
          cost: 0,
          scheduledDate: toPrismaDate(data.scheduledDate)
        },
        include: {
          asset: { select: { name: true } },
          assignee: { select: { name: true } }
        }
      });

      await prisma.asset.update({
        where: { id: data.assetId },
        data: { status: 'UNDER_MAINTENANCE' }
      });

      await logAuditAction('usr-admin', 'CREATE_MAINTENANCE', `Filed repair order for asset ID ${data.assetId}.`);

      return {
        id: newOrder.id,
        assetId: newOrder.assetId,
        assetName: newOrder.asset?.name || 'Unknown Asset',
        assignedToId: newOrder.assigneeId || null,
        assignedToName: newOrder.assignee?.name || 'Unassigned',
        title: newOrder.title,
        description: newOrder.description,
        priority: data.priority,
        status: 'OPEN',
        cost: 0,
        scheduledDate: data.scheduledDate,
        completedDate: null,
        createdAt: newOrder.createdAt.toISOString()
      };
    }
  } catch (error) {
    console.error('createMaintenanceAction database error:', error);
  }
  return mockDb.createMaintenanceOrder({
    ...data,
    status: 'OPEN',
    cost: 0,
    completedDate: null
  });
}

export async function updateMaintenanceAction(
  id: string,
  data: { status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED'; cost?: number },
  actorId: string
): Promise<MaintenanceOrder | null> {
  try {
    const hasDb = await isDbConnected();
    if (hasDb) {
      const updated = await prisma.maintenanceRequest.update({
        where: { id },
        data: {
          status: data.status === 'OPEN' ? 'PENDING' : data.status as any,
          cost: data.cost,
          completedDate: data.status === 'RESOLVED' ? new Date() : undefined
        },
        include: { asset: true, assignee: true }
      });

      if (data.status === 'RESOLVED') {
        await prisma.asset.update({
          where: { id: updated.assetId },
          data: { status: 'AVAILABLE' }
        });
      }

      await logAuditAction(actorId, 'UPDATE_MAINTENANCE_STATUS', `Modified maintenance ID ${id} to ${data.status}.`);

      return {
        id: updated.id,
        assetId: updated.assetId,
        assetName: updated.asset?.name || 'Unknown',
        assignedToId: updated.assigneeId,
        assignedToName: updated.assignee?.name || 'Unassigned',
        title: updated.title,
        description: updated.description,
        priority: 'MEDIUM',
        status: data.status,
        cost: updated.cost,
        scheduledDate: updated.scheduledDate.toISOString(),
        completedDate: updated.completedDate ? updated.completedDate.toISOString() : null,
        createdAt: updated.createdAt.toISOString()
      };
    }
  } catch (error) {
    console.error('updateMaintenanceAction database error:', error);
  }
  return mockDb.updateMaintenance(id, data as any, actorId);
}

// ==========================================
// COMPLIANCE AUDITS
// ==========================================

export async function getAuditLogsAction(): Promise<AuditLog[]> {
  try {
    const hasDb = await isDbConnected();
    if (hasDb) {
      const dbLogs = await prisma.activityLog.findMany({
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
        take: 50
      });
      return dbLogs.map((log: any) => ({
        id: log.id,
        userId: log.userId,
        userName: log.user?.name || 'System / Guest',
        action: log.action,
        details: log.details,
        timestamp: log.createdAt.toISOString(),
        ipAddress: log.ipAddress || '127.0.0.1',
        severity: log.action.includes('ALERT') || log.action.includes('CRITICAL') ? 'CRITICAL' : 'INFO'
      }));
    }
  } catch (error) {
    console.error('getAuditLogsAction database error:', error);
  }
  return mockDb.getAuditLogs();
}

export async function logAuditAction(
  userId: string | null,
  action: string,
  details: string,
  severity: 'INFO' | 'WARNING' | 'CRITICAL' = 'INFO'
): Promise<AuditLog> {
  try {
    const hasDb = await isDbConnected();
    if (hasDb) {
      const newLog = await prisma.activityLog.create({
        data: {
          userId: userId || undefined,
          action,
          details,
          ipAddress: '127.0.0.1'
        },
        include: { user: { select: { name: true } } }
      });
      return {
        id: newLog.id,
        userId: newLog.userId,
        userName: newLog.user?.name || 'System / Guest',
        action: newLog.action,
        details: newLog.details,
        timestamp: newLog.createdAt.toISOString(),
        ipAddress: newLog.ipAddress,
        severity
      };
    }
  } catch (error) {
    console.error('logAuditAction database error:', error);
  }
  return mockDb.logAction(userId, action, details, severity);
}

// ==========================================
// NOTIFICATIONS
// ==========================================

export async function getNotificationsAction(userId: string): Promise<Notification[]> {
  try {
    const hasDb = await isDbConnected();
    if (hasDb) {
      const dbNotifs = await prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });
      return dbNotifs.map((n: any) => ({
        id: n.id,
        userId: n.userId,
        title: n.title,
        message: n.message,
        type: 'INFO',
        read: n.read,
        createdAt: n.createdAt.toISOString()
      }));
    }
  } catch (error) {
    console.error('getNotificationsAction database error:', error);
  }
  return mockDb.getNotifications(userId);
}

export async function markNotificationsAsReadAction(userId: string): Promise<boolean> {
  try {
    const hasDb = await isDbConnected();
    if (hasDb) {
      await prisma.notification.updateMany({
        where: { userId, read: false },
        data: { read: true }
      });
      return true;
    }
  } catch (error) {
    console.error('markNotificationsAsReadAction database error:', error);
  }
  mockDb.markNotificationsAsRead(userId);
  return true;
}

// ==========================================
// AI RECOMMENDATIONS
// ==========================================

export async function getRecommendationsAction(): Promise<AIRecommendation[]> {
  return mockDb.getRecommendations();
}

export async function applyRecommendationAction(id: string, actorId: string): Promise<AIRecommendation | null> {
  const result = mockDb.applyRecommendation(id, actorId);
  try {
    const hasDb = await isDbConnected();
    if (hasDb && result) {
      await prisma.maintenanceRequest.create({
        data: {
          assetId: result.assetId,
          creatorId: actorId,
          title: `AI Action: Predictive Maintenance`,
          description: result.recommendation,
          status: 'PENDING',
          cost: 150.00,
          scheduledDate: new Date(Date.now() + 86400000 * 2)
        }
      });
      await logAuditAction(actorId, 'APPLY_AI_RECOMMENDATION', `Applied AI optimization for asset ID ${result.assetId}.`);
    }
  } catch (error) {
    console.error('applyRecommendationAction database side-effect error:', error);
  }
  return result;
}

export async function dismissRecommendationAction(id: string): Promise<AIRecommendation | null> {
  return mockDb.dismissRecommendation(id);
}
