export type UserRole = 'customer' | 'worker' | 'admin';

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email?: string;
  addresses: Address[];
}

export interface Address {
  id: string;
  tag: string; // 'Home' | 'Work' | 'Other'
  details: string;
}

export type WorkerStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export interface Worker {
  id: string;
  name: string;
  storeName?: string;
  storeAddress: string;
  mobile: string;
  email: string;
  status: WorkerStatus;
  category: string; // e.g. 'Plumber', 'Electrician'
  rating: number;
  reviewCount: number;
  earningsWeekly: number;
  earningsMonthly: number;
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    ifscCode: string;
  };
  isAvailable: boolean;
  serviceAreas: string[];
}

export type BookingStatus =
  | 'PENDING_ACCEPTANCE'
  | 'WORKER_ACCEPTED'
  | 'WORKER_TRAVELLING'
  | 'WORKER_ARRIVED'
  | 'SERVICE_STARTED'
  | 'SERVICE_COMPLETED'
  | 'COMPLETED'
  | 'REJECTED';

export interface Booking {
  id: string;
  category: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  address: string;
  date: string;
  time: string;
  problemDescription: string;
  photoUrl?: string;
  status: BookingStatus;
  workerId?: string;
  workerName?: string;
  emergencyOption?: '30_MIN' | '1_HOUR' | '2_HOUR' | 'NONE';
  emergencyFee?: number;
  completedPhotoUrl?: string;
  qrCodeUrl?: string;
  paymentStatus: 'PENDING' | 'SUCCESS';
  paymentMethod?: 'UPI' | 'CASH' | 'WALLET' | 'CARD' | 'NET_BANKING';
  amount?: number;
  rating?: number;
  reviewText?: string;
  reviewDate?: string;
  reviewReply?: string;
  createdAt: string;
}

export interface Message {
  id: string;
  bookingId: string;
  senderType: 'customer' | 'worker';
  text?: string;
  imageUrl?: string;
  voiceUrl?: string;
  location?: { lat: number; lng: number; address: string };
  timestamp: string;
  read: boolean;
}

export interface SupportTicket {
  id: string;
  customerName: string;
  email: string;
  subject: string;
  message: string;
  status: 'OPEN' | 'RESOLVED';
  reply?: string;
  createdAt: string;
}

export interface SystemNotification {
  id: string;
  userId: string; // customer mobile / worker email / 'admin'
  text: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  read: boolean;
  createdAt: string;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  description: string;
  expiryDate: string;
}
