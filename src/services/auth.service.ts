import { generateId, sellersStorage, usersStorage } from '@/lib/storage';
import { notificationService } from './notification.service';
import type { DemoSession, Seller, User, UserRole } from '@/types';

export interface AuthResult {
  ok: boolean;
  session?: DemoSession;
  error?: string;
}

export const authService = {
  getSession(): DemoSession | null {
    return usersStorage.getSession();
  },

  login(email: string, password: string, expectedRole?: UserRole): AuthResult {
    const user = usersStorage.findByEmail(email);
    if (!user) {
      return { ok: false, error: 'No demo account found for this email address.' };
    }
    if (user.status === 'SUSPENDED') {
      return { ok: false, error: 'This demo account is currently suspended by Admin.' };
    }
    if (user.demoPassword !== password) {
      return { ok: false, error: 'Invalid demo password. Try "demo123".' };
    }
    if (expectedRole && user.role !== expectedRole) {
      return {
        ok: false,
        error: `This portal requires a ${expectedRole} account. Your account role is ${user.role}.`,
      };
    }

    const session: DemoSession = {
      userId: user.id,
      role: user.role,
      email: user.email,
      name: user.name,
      sellerId: user.sellerId,
      warehouseId: user.warehouseId,
      deliveryPartnerId: user.deliveryPartnerId,
      loggedInAt: new Date().toISOString(),
    };
    usersStorage.setSession(session);
    return { ok: true, session };
  },

  registerBuyer(input: {
    name: string;
    email: string;
    phone: string;
    password: string;
  }): AuthResult {
    if (usersStorage.findByEmail(input.email)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const now = new Date().toISOString();
    const user: User = {
      id: generateId('usr'),
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      role: 'BUYER',
      status: 'ACTIVE',
      demoPassword: input.password,
      createdAt: now,
      updatedAt: now,
    };
    const users = usersStorage.getAll();
    usersStorage.saveAll([user, ...users]);

    const session: DemoSession = {
      userId: user.id,
      role: 'BUYER',
      email: user.email,
      name: user.name,
      loggedInAt: now,
    };
    usersStorage.setSession(session);
    return { ok: true, session };
  },

  registerSeller(input: {
    name: string;
    email: string;
    phone: string;
    password: string;
    storeName: string;
    businessType: string;
    city: string;
    pincode: string;
  }): AuthResult {
    if (usersStorage.findByEmail(input.email)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const now = new Date().toISOString();
    const userId = generateId('usr');
    const sellerId = generateId('sel');

    const user: User = {
      id: userId,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone.trim(),
      role: 'SELLER',
      status: 'ACTIVE',
      demoPassword: input.password,
      sellerId,
      createdAt: now,
      updatedAt: now,
    };

    const seller: Seller = {
      id: sellerId,
      userId,
      storeName: input.storeName.trim(),
      ownerName: input.name.trim(),
      email: user.email,
      phone: user.phone,
      businessType: input.businessType.trim(),
      gstDemoNumber: 'PENDING-KYC',
      panDemoNumber: 'PENDING-KYC',
      kycStatus: 'NOT_SUBMITTED',
      approvalStatus: 'PENDING',
      storeActive: false,
      commissionRate: 12,
      address: `${input.city.trim()}`,
      city: input.city.trim(),
      pincode: input.pincode.trim(),
      rating: 4.5,
      totalOrdersCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    usersStorage.saveAll([user, ...usersStorage.getAll()]);
    sellersStorage.upsert(seller);

    notificationService.notify({
      recipientRole: 'ADMIN',
      title: 'New Seller Registered',
      message: `${seller.storeName} (${seller.ownerName}) registered and awaits onboarding/approval.`,
      type: 'APPROVAL',
      linkUrl: '/admin/sellers',
    });

    const session: DemoSession = {
      userId: user.id,
      role: 'SELLER',
      email: user.email,
      name: user.name,
      sellerId,
      loggedInAt: now,
    };
    usersStorage.setSession(session);
    return { ok: true, session };
  },

  logout(): void {
    usersStorage.setSession(null);
  },

  updateCurrentUserProfile(userId: string, patch: { name: string; phone: string }): User | null {
    const updated = usersStorage.update(userId, (u) => ({
      ...u,
      name: patch.name.trim(),
      phone: patch.phone.trim(),
      updatedAt: new Date().toISOString(),
    }));
    if (updated) {
      const session = usersStorage.getSession();
      if (session && session.userId === userId) {
        usersStorage.setSession({ ...session, name: updated.name });
      }
    }
    return updated;
  },

  getPortalHomeForRole(role: UserRole): string {
    switch (role) {
      case 'BUYER':
        return '/';
      case 'SELLER':
        return '/seller/dashboard';
      case 'ADMIN':
        return '/admin/dashboard';
      case 'DELIVERY':
        return '/delivery/dashboard';
      case 'WAREHOUSE':
        return '/warehouse/dashboard';
      case 'SUPPORT':
        return '/support/dashboard';
    }
  },
};
