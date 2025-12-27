
export type ItemCategory = 'ID Card' | 'Electronics' | 'Books' | 'Wallet/Keys' | 'Clothing' | 'Other';
export type ItemStatus = 'Reported' | 'Matched' | 'Claimed' | 'Returned';
export type UserRole = 'Student' | 'Faculty' | 'Staff' | 'Guest' | 'Admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  collegeId?: string;
  points: number;
  password?: string;
}

export interface LostItem {
  id: string;
  reporterId: string;
  name: string;
  category: ItemCategory;
  description: string;
  location: string;
  dateLost: string;
  features: string;
  status: ItemStatus;
  imageUrl?: string;
  createdAt: number;
}

export interface FoundItem {
  id: string;
  finderId: string;
  name: string;
  category: ItemCategory;
  description: string;
  location: string;
  dateFound: string;
  imageUrl?: string;
  handoverInstructions: string;
  status: ItemStatus;
  createdAt: number;
}

export interface MatchSuggestion {
  lostItemId: string;
  foundItemId: string;
  score: number;
  reason: string;
}

export interface Claim {
  id: string;
  itemId: string;
  userId: string;
  verificationDetails: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'HandedOver' | 'Reopened';
  handoverPhoto?: string;
  handoverTimestamp?: number;
  pickupLocation?: string;
  pickupTime?: string;
  createdAt: number;
}
