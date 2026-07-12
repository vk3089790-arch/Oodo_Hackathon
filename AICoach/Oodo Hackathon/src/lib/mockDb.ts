export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'DEPARTMENT_HEAD' | 'ASSET_MANAGER' | 'EMPLOYEE';
  department: string;
}

export type AssetStatus = 'AVAILABLE' | 'ALLOCATED' | 'BOOKED' | 'UNDER_MAINTENANCE' | 'DISPOSED' | 'RETIRED' | 'IN_MAINTENANCE';

export interface Asset {
  id: string;
  name: string;
  serialNumber: string;
  category: string;
  status: AssetStatus;
  location: string;
  value: number;
  purchaseDate: string;
  ownerId?: string | null;
  ownerName?: string | null;
}

export interface Booking {
  id: string;
  assetId: string;
  assetName?: string;
  userId: string;
  userName?: string;
  startDate: string;
  endDate: string;
  purpose: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
  createdAt: string;
}

export interface MaintenanceOrder {
  id: string;
  assetId: string;
  assetName?: string;
  assignedToId?: string | null;
  assignedToName?: string | null;
  title: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  cost: number;
  scheduledDate: string;
  completedDate?: string | null;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId?: string | null;
  userName?: string | null;
  action: string;
  details: string;
  timestamp: string;
  ipAddress?: string | null;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'WARNING' | 'ALERT';
  read: boolean;
  createdAt: string;
}

export interface AIRecommendation {
  id: string;
  assetId: string;
  assetName?: string;
  type: 'PREDICTIVE_MAINTENANCE' | 'UTILIZATION' | 'COST_SAVINGS';
  recommendation: string;
  confidenceScore: number;
  status: 'ACTIVE' | 'APPLIED' | 'DISMISSED';
  createdAt: string;
}

// Initial Mock Datastore
const INITIAL_USERS: User[] = [
  { id: 'usr-admin', email: 'admin@assetflow.com', name: 'Sarah Jenkins', role: 'ADMIN', department: 'IT Operations' },
  { id: 'usr-manager', email: 'manager@assetflow.com', name: 'Michael Chen', role: 'DEPARTMENT_HEAD', department: 'Facilities & Fleet' },
  { id: 'usr-tech', email: 'tech@assetflow.com', name: 'Alex Rivera', role: 'ASSET_MANAGER', department: 'Maintenance & Repairs' },
  { id: 'usr-employee', email: 'employee@assetflow.com', name: 'Emma Davis', role: 'EMPLOYEE', department: 'Marketing & Design' },
];

const INITIAL_ASSETS: Asset[] = [
  { id: 'ast-1', name: 'MacBook Pro 16" (M3 Max)', serialNumber: 'C02DF123XYZ', category: 'IT Hardware', status: 'AVAILABLE', location: 'HQ - Room 402', value: 3499.00, purchaseDate: '2025-01-15' },
  { id: 'ast-2', name: 'Tesla Model 3 Delivery Van', serialNumber: '5YJ3E1EB8LF', category: 'Vehicles', status: 'BOOKED', location: 'Garage B', value: 42000.00, purchaseDate: '2024-06-10' },
  { id: 'ast-3', name: 'AWS EC2 Production Cluster', serialNumber: 'AWS-SRV-990', category: 'Infrastructure', status: 'AVAILABLE', location: 'AWS us-east-1', value: 15000.00, purchaseDate: '2023-11-01' },
  { id: 'ast-4', name: 'Main Conference Room A Projector', serialNumber: 'PJ-EPSON-402', category: 'Office Equipment', status: 'IN_MAINTENANCE', location: 'HQ - Room 101', value: 1200.00, purchaseDate: '2024-03-22' },
  { id: 'ast-5', name: 'Adobe Creative Cloud Suite Enterprise', serialNumber: 'ADB-LIC-8812', category: 'Software Licenses', status: 'AVAILABLE', location: 'Cloud License Pool', value: 599.00, purchaseDate: '2025-02-18' },
  { id: 'ast-6', name: 'iPad Pro 12.9" Design Kit', serialNumber: 'DLK-IPAD-007', category: 'IT Hardware', status: 'AVAILABLE', location: 'HQ - Room 402', value: 1099.00, purchaseDate: '2025-05-12' },
  { id: 'ast-7', name: 'Cisco Enterprise Firewall v2', serialNumber: 'CSC-FW-550', category: 'Infrastructure', status: 'AVAILABLE', location: 'Server Room 1', value: 7500.00, purchaseDate: '2024-08-05' },
];

const INITIAL_BOOKINGS: Booking[] = [
  { id: 'bkg-1', assetId: 'ast-2', userId: 'usr-manager', startDate: '2026-07-15T09:00:00.000Z', endDate: '2026-07-20T17:00:00.000Z', purpose: 'Offsite marketing event logistics', status: 'APPROVED', createdAt: '2026-07-10T12:00:00.000Z' },
  { id: 'bkg-2', assetId: 'ast-1', userId: 'usr-employee', startDate: '2026-07-18T10:00:00.000Z', endDate: '2026-07-18T16:00:00.000Z', purpose: 'Video rendering presentation task', status: 'PENDING', createdAt: '2026-07-11T09:30:00.000Z' },
];

const INITIAL_MAINTENANCE: MaintenanceOrder[] = [
  { id: 'maint-1', assetId: 'ast-4', assignedToId: 'usr-tech', title: 'Flickering Lamp replacement', description: 'Bulb is flickering during long presentations. Needs a fresh replacement lamp and filter cleanup.', priority: 'HIGH', status: 'IN_PROGRESS', cost: 180.00, scheduledDate: '2026-07-11T10:00:00.000Z', createdAt: '2026-07-10T14:20:00.000Z' },
  { id: 'maint-2', assetId: 'ast-3', assignedToId: 'usr-tech', title: 'Database connection optimization', description: 'Routine system patching and memory alignment to resolve query delays.', priority: 'MEDIUM', status: 'RESOLVED', cost: 0.00, scheduledDate: '2026-07-05T02:00:00.000Z', completedDate: '2026-07-05T04:30:00.000Z', createdAt: '2026-07-04T18:00:00.000Z' },
];

const INITIAL_AUDITS: AuditLog[] = [
  { id: 'aud-1', userId: 'usr-admin', action: 'CREATE_ASSET', details: 'Added MacBook Pro 16" (M3 Max) to IT Hardware registry.', timestamp: '2026-07-10T09:15:00.000Z', ipAddress: '192.168.1.50', severity: 'INFO' },
  { id: 'aud-2', userId: 'usr-manager', action: 'BOOK_ASSET', details: 'Reserved Tesla Model 3 Delivery Van for marketing event.', timestamp: '2026-07-10T12:00:00.000Z', ipAddress: '192.168.1.102', severity: 'INFO' },
  { id: 'aud-3', userId: 'usr-admin', action: 'SECURITY_CHECK', details: 'Failed authentication attempt from external IP block 203.0.113.5.', timestamp: '2026-07-11T23:45:00.000Z', ipAddress: '203.0.113.5', severity: 'CRITICAL' },
];

const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: 'ntf-1', userId: 'usr-tech', title: 'New Maintenance Assigned', message: 'You have been assigned to: Flickering Lamp replacement.', type: 'INFO', read: false, createdAt: '2026-07-10T14:21:00.000Z' },
  { id: 'ntf-2', userId: 'usr-admin', title: 'Security Alert', message: 'Unauthorized login attempts detected from unknown IP.', type: 'ALERT', read: false, createdAt: '2026-07-11T23:46:00.000Z' },
  { id: 'ntf-3', userId: 'usr-manager', title: 'Booking Approved', message: 'Your booking request for Tesla Model 3 Delivery Van has been approved.', type: 'INFO', read: true, createdAt: '2026-07-10T12:05:00.000Z' },
];

const INITIAL_RECOMMENDATIONS: AIRecommendation[] = [
  { id: 'rec-1', assetId: 'ast-4', type: 'PREDICTIVE_MAINTENANCE', recommendation: 'Predictive analytics indicate the projector lamp is operating at 92% capacity. Schedule lamp replacement within 15 operating hours to avoid unexpected presentation failures.', confidenceScore: 0.94, status: 'ACTIVE', createdAt: '2026-07-12T08:00:00.000Z' },
  { id: 'rec-2', assetId: 'ast-2', type: 'UTILIZATION', recommendation: 'Utilization analysis shows Tesla Model 3 is unbooked 72% of weekdays. Recommend consolidation or leasing options to save operations costs.', confidenceScore: 0.81, status: 'ACTIVE', createdAt: '2026-07-12T08:15:00.000Z' },
  { id: 'rec-3', assetId: 'ast-3', type: 'COST_SAVINGS', recommendation: 'Cloud infrastructure cluster AWS EC2 reports low CPU utilization (avg < 5%) during weekends. Apply scheduled scale-down policies to save an estimated $420/month.', confidenceScore: 0.97, status: 'ACTIVE', createdAt: '2026-07-12T08:30:00.000Z' },
];

// Global in-memory DB references
class MockDatabase {
  users = [...INITIAL_USERS];
  assets = [...INITIAL_ASSETS];
  bookings = [...INITIAL_BOOKINGS];
  maintenance = [...INITIAL_MAINTENANCE];
  audits = [...INITIAL_AUDITS];
  notifications = [...INITIAL_NOTIFICATIONS];
  recommendations = [...INITIAL_RECOMMENDATIONS];

  constructor() {
    // Attempt local storage sync if in client, but since we are server side we persist in this instance
  }

  // --- Users ---
  getUsers() {
    return this.users;
  }
  getUserById(id: string) {
    return this.users.find(u => u.id === id);
  }
  getUserByEmail(email: string) {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  // --- Assets ---
  getAssets() {
    return this.assets.map(asset => {
      const owner = asset.ownerId ? this.getUserById(asset.ownerId) : null;
      return {
        ...asset,
        ownerName: owner ? owner.name : null
      };
    });
  }
  getAssetById(id: string) {
    const asset = this.assets.find(a => a.id === id);
    if (!asset) return null;
    const owner = asset.ownerId ? this.getUserById(asset.ownerId) : null;
    return { ...asset, ownerName: owner ? owner.name : null };
  }
  createAsset(data: Omit<Asset, 'id'>) {
    const newAsset: Asset = {
      ...data,
      id: `ast-${Date.now()}`,
    };
    this.assets.push(newAsset);
    this.logAction('usr-admin', 'CREATE_ASSET', `Added ${newAsset.name} to the registry.`, 'INFO');
    return newAsset;
  }
  updateAsset(id: string, data: Partial<Asset>) {
    const idx = this.assets.findIndex(a => a.id === id);
    if (idx === -1) return null;
    this.assets[idx] = { ...this.assets[idx], ...data };
    this.logAction('usr-admin', 'UPDATE_ASSET', `Modified status/details of asset ID ${id}.`, 'INFO');
    return this.assets[idx];
  }
  deleteAsset(id: string) {
    const idx = this.assets.findIndex(a => a.id === id);
    if (idx === -1) return false;
    const name = this.assets[idx].name;
    this.assets.splice(idx, 1);
    this.logAction('usr-admin', 'DELETE_ASSET', `Removed asset ${name} (ID: ${id}) from the system.`, 'WARNING');
    return true;
  }

  // --- Bookings ---
  getBookings() {
    return this.bookings.map(booking => {
      const asset = this.getAssetById(booking.assetId);
      const user = this.getUserById(booking.userId);
      return {
        ...booking,
        assetName: asset ? asset.name : 'Unknown Asset',
        userName: user ? user.name : 'Unknown User'
      };
    });
  }
  createBooking(data: Omit<Booking, 'id' | 'createdAt'>) {
    // Conflict Check
    const overlaps = this.bookings.filter(b => 
      b.assetId === data.assetId &&
      b.status === 'APPROVED' &&
      ((new Date(data.startDate) <= new Date(b.endDate)) && (new Date(data.endDate) >= new Date(b.startDate)))
    );

    if (overlaps.length > 0) {
      throw new Error('This asset is already booked for the selected dates.');
    }

    const asset = this.getAssetById(data.assetId);
    if (asset?.status === 'IN_MAINTENANCE') {
      throw new Error('Asset is currently undergoing maintenance and cannot be booked.');
    }

    const newBooking: Booking = {
      ...data,
      id: `bkg-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    this.bookings.push(newBooking);
    
    // Auto approve if employee or simple workflow, or manager self-approves
    const user = this.getUserById(data.userId);
    if (user?.role === 'ADMIN' || user?.role === 'DEPARTMENT_HEAD') {
      newBooking.status = 'APPROVED';
      this.updateAsset(data.assetId, { status: 'BOOKED' });
    }

    this.logAction(data.userId, 'BOOK_ASSET', `Created booking request for asset ID ${data.assetId}.`, 'INFO');
    return newBooking;
  }
  updateBookingStatus(id: string, status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED', actorId: string) {
    const booking = this.bookings.find(b => b.id === id);
    if (!booking) return null;
    booking.status = status;

    if (status === 'APPROVED') {
      this.updateAsset(booking.assetId, { status: 'BOOKED' });
      // Notify
      this.createNotification(booking.userId, 'Booking Approved', `Your booking request for ${this.getAssetById(booking.assetId)?.name} has been APPROVED.`, 'INFO');
    } else if (status === 'COMPLETED' || status === 'REJECTED') {
      this.updateAsset(booking.assetId, { status: 'AVAILABLE' });
      this.createNotification(booking.userId, `Booking ${status}`, `Your booking request is now marked as ${status.toLowerCase()}.`, 'INFO');
    }

    this.logAction(actorId, 'UPDATE_BOOKING', `Updated booking ID ${id} to ${status}.`, 'INFO');
    return booking;
  }

  // --- Maintenance ---
  getMaintenanceOrders() {
    return this.maintenance.map(order => {
      const asset = this.getAssetById(order.assetId);
      const user = order.assignedToId ? this.getUserById(order.assignedToId) : null;
      return {
        ...order,
        assetName: asset ? asset.name : 'Unknown Asset',
        assignedToName: user ? user.name : 'Unassigned'
      };
    });
  }
  createMaintenanceOrder(data: Omit<MaintenanceOrder, 'id' | 'createdAt'>) {
    const newOrder: MaintenanceOrder = {
      ...data,
      id: `maint-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    this.maintenance.push(newOrder);
    this.updateAsset(data.assetId, { status: 'IN_MAINTENANCE' });
    
    if (data.assignedToId) {
      this.createNotification(data.assignedToId, 'Maintenance Order Assigned', `New work order assigned: "${data.title}"`, 'INFO');
    }

    this.logAction('usr-admin', 'CREATE_MAINTENANCE', `Created work order for asset ID ${data.assetId}.`, 'WARNING');
    return newOrder;
  }
  updateMaintenance(id: string, data: Partial<MaintenanceOrder>, actorId: string) {
    const idx = this.maintenance.findIndex(m => m.id === id);
    if (idx === -1) return null;
    this.maintenance[idx] = { ...this.maintenance[idx], ...data };
    
    const order = this.maintenance[idx];
    if (data.status === 'RESOLVED') {
      this.updateAsset(order.assetId, { status: 'AVAILABLE' });
      order.completedDate = new Date().toISOString();
      this.logAction(actorId, 'RESOLVE_MAINTENANCE', `Completed maintenance order ID ${id} ($${order.cost} logged).`, 'INFO');
    } else {
      this.logAction(actorId, 'UPDATE_MAINTENANCE', `Updated details for maintenance order ID ${id}.`, 'INFO');
    }

    return order;
  }

  // --- Audits ---
  getAuditLogs() {
    return this.audits.map(log => {
      const user = log.userId ? this.getUserById(log.userId) : null;
      return {
        ...log,
        userName: user ? user.name : 'System / Guest'
      };
    });
  }
  logAction(userId: string | null, action: string, details: string, severity: 'INFO' | 'WARNING' | 'CRITICAL' = 'INFO') {
    const newLog: AuditLog = {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId,
      action,
      details,
      timestamp: new Date().toISOString(),
      ipAddress: '127.0.0.1',
      severity
    };
    this.audits.unshift(newLog); // newer first
    return newLog;
  }

  // --- Notifications ---
  getNotifications(userId: string) {
    return this.notifications.filter(n => n.userId === userId).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  createNotification(userId: string, title: string, message: string, type: 'INFO' | 'WARNING' | 'ALERT') {
    const newNotif: Notification = {
      id: `ntf-${Date.now()}`,
      userId,
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString()
    };
    this.notifications.unshift(newNotif);
    return newNotif;
  }
  markNotificationsAsRead(userId: string) {
    this.notifications = this.notifications.map(n => n.userId === userId ? { ...n, read: true } : n);
  }

  // --- AI Recommendations ---
  getRecommendations() {
    return this.recommendations.map(rec => {
      const asset = this.getAssetById(rec.assetId);
      return {
        ...rec,
        assetName: asset ? asset.name : 'Unknown Asset'
      };
    });
  }
  applyRecommendation(id: string, actorId: string) {
    const rec = this.recommendations.find(r => r.id === id);
    if (!rec || rec.status !== 'ACTIVE') return null;
    
    rec.status = 'APPLIED';
    
    // Perform action
    if (rec.type === 'PREDICTIVE_MAINTENANCE') {
      this.createMaintenanceOrder({
        assetId: rec.assetId,
        assignedToId: 'usr-tech',
        title: `AI Action: Predictive Maintenance`,
        description: rec.recommendation,
        priority: 'HIGH',
        status: 'OPEN',
        cost: 150.00,
        scheduledDate: new Date(Date.now() + 86400000 * 2).toISOString(), // 2 days out
      });
    } else if (rec.type === 'COST_SAVINGS') {
      this.logAction(actorId, 'AI_COST_SAVINGS_APPLIED', `Applied optimization: ${rec.recommendation}`, 'INFO');
    }
    
    this.logAction(actorId, 'APPLY_AI_RECOMMENDATION', `Approved AI suggestion ID ${id}.`, 'INFO');
    return rec;
  }
  dismissRecommendation(id: string) {
    const rec = this.recommendations.find(r => r.id === id);
    if (!rec) return null;
    rec.status = 'DISMISSED';
    return rec;
  }
}

// Create a single server-side global instance to maintain state
const globalForMockDb = globalThis as unknown as {
  mockDbInstance: MockDatabase | undefined;
};

export const mockDb = globalForMockDb.mockDbInstance ?? new MockDatabase();

if (process.env.NODE_ENV !== 'production') {
  globalForMockDb.mockDbInstance = mockDb;
}
