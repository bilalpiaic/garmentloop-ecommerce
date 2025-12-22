import bcrypt from "bcryptjs";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";

import { prisma } from "@/lib/db";

import type { NextAuthOptions } from "next-auth";

/**
 * NextAuth configuration for GarmentLoop
 * Supports: Credentials (email/password), Google OAuth, Apple OAuth
 */
export const authOptions: NextAuthOptions = {
  providers: [
    // Credentials Provider (email/password)
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        const customer = await prisma.customer.findUnique({
          where: { email: credentials.email.toLowerCase() },
        });

        if (!customer) {
          throw new Error("No account found with this email");
        }

        if (!customer.passwordHash) {
          throw new Error("Please use social login for this account");
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          customer.passwordHash
        );

        if (!isPasswordValid) {
          throw new Error("Invalid password");
        }

        if (!customer.emailVerified) {
          throw new Error("Please verify your email before logging in");
        }

        // Update last login
        await prisma.customer.update({
          where: { id: customer.id },
          data: { lastLoginAt: new Date() },
        });

        return {
          id: customer.id,
          email: customer.email,
          name: customer.name,
          image: customer.avatar,
        };
      },
    }),

    // Google OAuth Provider
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            allowDangerousEmailAccountLinking: true,
          }),
        ]
      : []),
  ],

  callbacks: {
    async signIn({ user, account }) {
      // For OAuth providers, create or update customer
      if (account?.provider === "google" || account?.provider === "apple") {
        try {
          const existingCustomer = await prisma.customer.findUnique({
            where: { email: user.email! },
          });

          if (existingCustomer) {
            // Update existing customer with OAuth info
            await prisma.customer.update({
              where: { id: existingCustomer.id },
              data: {
                provider: account.provider === "google" ? "GOOGLE" : "APPLE",
                providerId: account.providerAccountId,
                emailVerified: new Date(),
                lastLoginAt: new Date(),
                avatar: user.image || existingCustomer.avatar,
              },
            });
          } else {
            // Create new customer
            await prisma.customer.create({
              data: {
                email: user.email!.toLowerCase(),
                name: user.name || "Customer",
                avatar: user.image,
                provider: account.provider === "google" ? "GOOGLE" : "APPLE",
                providerId: account.providerAccountId,
                emailVerified: new Date(),
                lastLoginAt: new Date(),
              },
            });
          }
        } catch (error) {
          console.error("Error in signIn callback:", error);
          return false;
        }
      }

      return true;
    },

    async jwt({ token, user, account }) {
      // Initial sign in
      if (user) {
        token.id = user.id;
      }

      // For OAuth, fetch the customer ID
      if (account && (account.provider === "google" || account.provider === "apple")) {
        const customer = await prisma.customer.findUnique({
          where: { email: token.email! },
          select: { id: true },
        });
        if (customer) {
          token.id = customer.id;
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },

  pages: {
    signIn: "/login",
    signOut: "/",
    error: "/login",
    verifyRequest: "/verify-email",
    newUser: "/account",
  },

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },

  secret: process.env.NEXTAUTH_SECRET,

  debug: process.env.NODE_ENV === "development",
};

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
