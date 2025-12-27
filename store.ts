
import { LostItem, FoundItem, User, Claim, ItemStatus, UserRole } from './types';

export interface AppState {
  users: User[];
  lostItems: LostItem[];
  foundItems: FoundItem[];
  claims: Claim[];
}

const STORAGE_KEY = 'unifound_data_v1';

const initialData: AppState = {
  users: [
    { id: 'admin-root', name: 'Chaithu (Admin)', email: 'chaithu@klh.edu.in', role: 'Admin', points: 0, password: 'klh@345' }
  ],
  lostItems: [],
  foundItems: [],
  claims: []
};

export const getStoredData = (): AppState => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return initialData;
  try {
    return JSON.parse(data);
  } catch (e) {
    return initialData;
  }
};

export const setStoredData = (data: AppState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const findOrCreateUser = (email: string, name: string, role: UserRole, password?: string): User | null => {
  // Strict Role-Based Authentication
  if (role === 'Admin') {
    if (email.toLowerCase() !== 'chaithu@klh.edu.in' || password !== 'klh@345') {
      return null;
    }
  } else {
    // For all other users (Student, Faculty, Staff), enforce default password
    if (password !== 'klh@123') {
      return null;
    }
  }

  const data = getStoredData();
  const existingUser = data.users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (existingUser) {

    if (existingUser.name !== name || existingUser.role !== role) {
      const updatedUsers = data.users.map(u =>
        u.id === existingUser.id ? { ...u, name, role } : u
      );
      setStoredData({ ...data, users: updatedUsers });
      return { ...existingUser, name, role };
    }
    return existingUser;
  }

  const newUser: User = {
    id: 'U-' + Math.random().toString(36).substr(2, 9),
    name,
    email,
    role,
    points: 0,
    password // Save new password
  };

  data.users.push(newUser);
  setStoredData(data);
  return newUser;
};

export const addLostItemToStore = (item: LostItem) => {
  const data = getStoredData();
  data.lostItems = [item, ...data.lostItems];
  setStoredData(data);
  return data;
};

export const addFoundItemToStore = (item: FoundItem) => {
  const data = getStoredData();
  data.foundItems = [item, ...data.foundItems];
  setStoredData(data);
  return data;
};

export const deleteFoundItemInStore = (itemId: string) => {
  const data = getStoredData();
  data.foundItems = data.foundItems.filter(i => i.id !== itemId);
  data.claims = data.claims.filter(c => c.itemId !== itemId);
  setStoredData(data);
  return data;
};

export const deleteLostItemInStore = (itemId: string) => {
  const data = getStoredData();
  data.lostItems = data.lostItems.filter(i => i.id !== itemId);
  setStoredData(data);
  return data;
};

export const addClaimToStore = (claim: Claim) => {
  const data = getStoredData();
  if (data.claims.some(c => c.itemId === claim.itemId && c.userId === claim.userId && c.status === 'Pending')) {
    return data;
  }
  data.claims = [claim, ...data.claims];
  setStoredData(data);
  return data;
};

export const updateClaimStatusInStore = (claimId: string, status: 'Pending' | 'Approved' | 'Rejected' | 'HandedOver' | 'Reopened', pickupLocation?: string, pickupTime?: string) => {
  const data = getStoredData();
  data.claims = data.claims.map(c =>
    c.id === claimId
      ? { ...c, status, pickupLocation, pickupTime }
      : c
  );
  setStoredData(data);
  return data;
};

export const completeHandoverInStore = (claimId: string, photo: string) => {
  const data = getStoredData();
  const claim = data.claims.find(c => c.id === claimId);
  if (!claim) return data;

  data.claims = data.claims.map(c =>
    c.id === claimId
      ? { ...c, status: 'HandedOver', handoverPhoto: photo, handoverTimestamp: Date.now() }
      : c
  );

  // Mark the item as fully returned
  data.foundItems = data.foundItems.map(i => i.id === claim.itemId ? { ...i, status: 'Returned' } : i);

  // Also close out any matching lost report from this user
  data.lostItems = data.lostItems.map(li => {
    const item = data.foundItems.find(fi => fi.id === claim.itemId);
    if (item && li.reporterId === claim.userId && (li.name.toLowerCase().includes(item.name.toLowerCase()) || item.name.toLowerCase().includes(li.name.toLowerCase()))) {
      return { ...li, status: 'Returned' };
    }
    return li;
  });

  // Gamification: Award points to the finder
  const item = data.foundItems.find(i => i.id === claim.itemId);
  if (item) {
    const finder = data.users.find(u => u.id === item.finderId);
    if (finder) {
      data.users = data.users.map(u =>
        u.id === finder.id ? { ...u, points: (u.points || 0) + 50 } : u
      );
    }
  }

  setStoredData(data);
  return data;
};
