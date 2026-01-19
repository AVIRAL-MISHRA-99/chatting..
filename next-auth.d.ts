/* eslint-disable @typescript-eslint/no-explicit-any */
import NextAuth, { DefaultSession, DefaultUser } from "next-auth";

declare module "next-auth" {
  interface User extends DefaultUser {
    id: string;
    fullName: string;
    phone: string;
    avatarUrl: string;
    bio: string;
    isOnline: boolean;
    lastSeen: any;
  }

  interface Session {
    user: {
      id: string;
      fullName: string;
      email: string;
      phone: string;
      avatarUrl: string;
    bio: string;
    isOnline: boolean;
    lastSeen: any;
    } & DefaultSession["user"];
  }

  interface JWT {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    avatarUrl: string;
    bio: string;
    isOnline: boolean;
    lastSeen: any;
  }
}