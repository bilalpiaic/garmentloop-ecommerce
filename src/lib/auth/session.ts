import { getServerSession } from "next-auth";

import { authOptions } from "./config";

import type { Session } from "next-auth";

/**
 * Extended session type with customer ID
 */
export interface AuthSession extends Session {
  user: {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

/**
 * Get the current session on the server
 * @returns The session or null if not authenticated
 */
export async function getSession(): Promise<AuthSession | null> {
  const session = await getServerSession(authOptions);
  return session as AuthSession | null;
}

/**
 * Get the current authenticated user ID
 * @returns The user ID or null if not authenticated
 */
export async function getCurrentUserId(): Promise<string | null> {
  const session = await getSession();
  return session?.user?.id ?? null;
}

/**
 * Check if the current user is authenticated
 * @returns True if authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const session = await getSession();
  return !!session?.user?.id;
}

/**
 * Require authentication - throws if not authenticated
 * @returns The authenticated session
 * @throws Error if not authenticated
 */
export async function requireAuth(): Promise<AuthSession> {
  const session = await getSession();
  if (!session?.user?.id) {
    throw new Error("Authentication required");
  }
  return session;
}

/**
 * Get session with user details from database
 * @returns Session with full user details or null
 */
export async function getSessionWithUser() {
  const session = await getSession();
  if (!session?.user?.id) return null;

  // Import prisma here to avoid circular dependencies
  const { prisma } = await import("@/lib/db");

  const customer = await prisma.customer.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      avatar: true,
      emailVerified: true,
      preferences: true,
    },
  });

  if (!customer) return null;

  return {
    ...session,
    user: {
      ...session.user,
      ...customer,
    },
  };
}
