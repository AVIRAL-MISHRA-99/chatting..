/* eslint-disable @typescript-eslint/no-explicit-any */
import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET, // Add this to .env
  session: {
    strategy: "jwt",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        phone: { label: "Phone", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(
      credentials: Record<"phone" | "password", string> | undefined
      ): Promise<any | null> {
        if (!credentials?.phone || !credentials?.password) {
          throw new Error("Phone and password required");
        }

        // 🔹 Find user by phone
        const user = await prisma.user.findUnique({
          where: { phone: credentials.phone },
        });

        if (!user) throw new Error("No user found");

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) throw new Error("Invalid password");

        // 🔹 Return only safe fields
        return {
          id: user.id.toString(),
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          bio: user.bio,
          avatarUrl: user.avatarUrl,
          lastSeen: user.lastSeen,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id;
        token.fullName = (user as any).fullName;
        token.email = (user as any).email;
        token.phone = (user as any).phone;
        token.bio = (user as any).bio;
        token.avatarUrl = (user as any).avatarUrl;
        token.lastSeen = (user as any).lastSeen;
        token.isOnline = (user as any).isOnline;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.fullName = token.fullName as string;
        session.user.email = token.email as string;
        session.user.phone = token.phone as string;
        session.user.bio = token.bio as string;
        session.user.avatarUrl = token.avatarUrl as string;
        session.user.lastSeen = token.lastSeen as string | null;
        session.user.isOnline = token.isOnline as boolean;
      }
      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };