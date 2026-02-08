import { eq, and, desc, asc, like, sql, or, gte, lte, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  helpListings, InsertHelpListing, HelpListing,
  listingMedia, ListingMedia,
  verificationRecords, VerificationRecord,
  donations, Donation,
  reports, Report,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ───────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) { console.error("[Database] Failed to upsert user:", error); throw error; }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

// ─── Help Listings ───────────────────────────────────────
export async function createHelpListing(data: InsertHelpListing) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(helpListings).values(data);
  return result[0].insertId;
}

export async function updateHelpListing(id: number, data: Partial<InsertHelpListing>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(helpListings).set(data).where(eq(helpListings.id, id));
}

export async function getHelpListingById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(helpListings).where(eq(helpListings.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getApprovedListings(filters: {
  country?: string;
  city?: string;
  category?: string;
  urgency?: string;
  verifiedOnly?: boolean;
  maxAmount?: number;
  sortBy?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return { listings: [], total: 0 };

  const conditions = [eq(helpListings.status, "approved")];
  if (filters.country) conditions.push(eq(helpListings.country, filters.country));
  if (filters.city) conditions.push(eq(helpListings.city, filters.city));
  if (filters.category) conditions.push(eq(helpListings.category, filters.category as any));
  if (filters.urgency) conditions.push(eq(helpListings.urgency, filters.urgency as any));
  if (filters.verifiedOnly) conditions.push(
    inArray(helpListings.verificationLevel, ["id_verified", "ngo_verified", "platform_verified"])
  );

  const where = and(...conditions);
  const countResult = await db.select({ count: sql<number>`count(*)` }).from(helpListings).where(where);
  const total = countResult[0]?.count ?? 0;

  let query = db.select().from(helpListings).where(where);

  if (filters.sortBy === "recent") query = query.orderBy(desc(helpListings.createdAt)) as any;
  else if (filters.sortBy === "urgent") query = query.orderBy(desc(helpListings.urgency)) as any;
  else if (filters.sortBy === "amount_remaining") query = query.orderBy(asc(helpListings.collectedAmount)) as any;
  else query = query.orderBy(desc(helpListings.createdAt)) as any;

  const listings = await query.limit(filters.limit ?? 20).offset(filters.offset ?? 0);
  return { listings, total };
}

export async function getUrgentListings(limit = 6) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(helpListings)
    .where(and(eq(helpListings.status, "approved"), eq(helpListings.urgency, "critical")))
    .orderBy(desc(helpListings.createdAt))
    .limit(limit);
}

export async function getSuccessStories(limit = 6) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(helpListings)
    .where(and(eq(helpListings.status, "completed"), eq(helpListings.isSuccess, true)))
    .orderBy(desc(helpListings.updatedAt))
    .limit(limit);
}

export async function getUserListings(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(helpListings)
    .where(eq(helpListings.userId, userId))
    .orderBy(desc(helpListings.createdAt));
}

export async function getAllListingsAdmin(filters: {
  status?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return { listings: [], total: 0 };
  const conditions = [];
  if (filters.status) conditions.push(eq(helpListings.status, filters.status as any));
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const countResult = await db.select({ count: sql<number>`count(*)` }).from(helpListings).where(where);
  const total = countResult[0]?.count ?? 0;
  const listings = await db.select().from(helpListings).where(where)
    .orderBy(desc(helpListings.createdAt))
    .limit(filters.limit ?? 50).offset(filters.offset ?? 0);
  return { listings, total };
}

export async function incrementViewCount(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(helpListings).set({ viewCount: sql`${helpListings.viewCount} + 1` }).where(eq(helpListings.id, id));
}

// ─── Listing Media ───────────────────────────────────────
export async function addListingMedia(data: { listingId: number; type: "image" | "video" | "document"; url: string; fileKey: string; filename?: string; mimeType?: string; isPrivate?: boolean }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(listingMedia).values(data);
}

export async function getListingMedia(listingId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(listingMedia).where(eq(listingMedia.listingId, listingId));
}

// ─── Verification ────────────────────────────────────────
export async function createVerification(data: { listingId: number; userId: number; idDocumentUrl?: string; idDocumentKey?: string; selfieUrl?: string; selfieKey?: string; ngoName?: string; ngoEndorsement?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(verificationRecords).values(data);
}

export async function getVerificationByListing(listingId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(verificationRecords).where(eq(verificationRecords.listingId, listingId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPendingVerifications() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(verificationRecords)
    .where(eq(verificationRecords.adminReviewStatus, "pending"))
    .orderBy(asc(verificationRecords.createdAt));
}

export async function updateVerification(id: number, data: { adminReviewStatus: "approved" | "rejected"; adminReviewNotes?: string; reviewedBy: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(verificationRecords).set({ ...data, reviewedAt: new Date() }).where(eq(verificationRecords.id, id));
}

export async function getVerificationWithMedia(listingId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(verificationRecords)
    .where(eq(verificationRecords.listingId, listingId))
    .orderBy(desc(verificationRecords.createdAt))
    .limit(1);
  if (result.length === 0) return undefined;
  return {
    ...result[0],
    idDocumentUrl: result[0].idDocumentUrl,
    selfieUrl: result[0].selfieUrl,
    ngoName: result[0].ngoName,
    adminReviewStatus: result[0].adminReviewStatus,
  };
}

// ─── Donations ───────────────────────────────────────────
export async function createDonation(data: { listingId: number; donorUserId?: number; amount: string; currency?: string; isAnonymous?: boolean; donorName?: string; message?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(donations).values({ ...data, status: "completed" });
  // Update collected amount
  await db.update(helpListings).set({
    collectedAmount: sql`${helpListings.collectedAmount} + ${data.amount}`
  }).where(eq(helpListings.id, data.listingId));
  return result[0].insertId;
}

export async function getListingDonations(listingId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(donations)
    .where(and(eq(donations.listingId, listingId), eq(donations.status, "completed")))
    .orderBy(desc(donations.createdAt))
    .limit(limit);
}

export async function getLastDonation(listingId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(donations)
    .where(and(eq(donations.listingId, listingId), eq(donations.status, "completed")))
    .orderBy(desc(donations.createdAt))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Reports ─────────────────────────────────────────────
export async function createReport(data: { listingId: number; reporterUserId?: number; reason: "fraud" | "inappropriate" | "duplicate" | "misleading" | "other"; description?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(reports).values(data);
}

export async function getPendingReports() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(reports)
    .where(eq(reports.status, "pending"))
    .orderBy(desc(reports.createdAt));
}

export async function updateReport(id: number, data: { status: "reviewed" | "resolved" | "dismissed"; adminNotes?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(reports).set(data).where(eq(reports.id, id));
}

// ─── Stats (Admin) ───────────────────────────────────────
export async function getAdminStats() {
  const db = await getDb();
  if (!db) return { totalListings: 0, pendingListings: 0, totalDonations: 0, totalUsers: 0, totalReports: 0 };

  const [listingsCount] = await db.select({ count: sql<number>`count(*)` }).from(helpListings);
  const [pendingCount] = await db.select({ count: sql<number>`count(*)` }).from(helpListings).where(eq(helpListings.status, "pending"));
  const [donationsSum] = await db.select({ total: sql<string>`COALESCE(SUM(amount), 0)` }).from(donations).where(eq(donations.status, "completed"));
  const [usersCount] = await db.select({ count: sql<number>`count(*)` }).from(users);
  const [reportsCount] = await db.select({ count: sql<number>`count(*)` }).from(reports).where(eq(reports.status, "pending"));

  return {
    totalListings: listingsCount?.count ?? 0,
    pendingListings: pendingCount?.count ?? 0,
    totalDonations: donationsSum?.total ?? "0",
    totalUsers: usersCount?.count ?? 0,
    totalReports: reportsCount?.count ?? 0,
  };
}
