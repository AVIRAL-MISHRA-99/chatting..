/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Friend {
  id: number;
  fullName: string;
  email?: string;
  avatarUrl?: string;
  isOnline?: boolean;
  bio?: string;
  chatId?: number;
  lastSeen?: any;
  lastMessageAt?: string;
  isBlocked?: boolean;
}