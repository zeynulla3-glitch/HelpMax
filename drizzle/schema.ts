import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, bigint, boolean, json, decimal } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Help Listings
export const helpListings = mysqlTable("helpListings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  // Step 1: Basic Info
  title: varchar("title", { length: 255 }).notNull(),
  category: mysqlEnum("category", [
    "medical", "disability", "children", "financial_crisis",
    "war_disaster", "elderly", "education", "housing", "other"
  ]).notNull(),
  urgency: mysqlEnum("urgency", ["normal", "urgent", "critical"]).default("normal").notNull(),
  // Step 2: Location
  country: varchar("country", { length: 100 }).notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  region: varchar("region", { length: 100 }),
  institution: varchar("institution", { length: 255 }),
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
  // Step 2: Bio
  personName: varchar("personName", { length: 100 }),
  personAge: int("personAge"),
  personGender: mysqlEnum("personGender", ["male", "female", "other", "prefer_not_to_say"]),
  backgroundStory: text("backgroundStory"),
  // Step 3: Story
  description: text("description").notNull(),
  currentCondition: text("currentCondition"),
  whyHelpNeeded: text("whyHelpNeeded"),
  consequences: text("consequences"),
  // Step 4: Funding
  targetAmount: decimal("targetAmount", { precision: 12, scale: 2 }).notNull(),
  collectedAmount: decimal("collectedAmount", { precision: 12, scale: 2 }).default("0").notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  fundingPurpose: json("fundingPurpose"),
  deadline: timestamp("deadline"),
  // Step 6: Contact
  phone: varchar("phone", { length: 20 }),
  whatsapp: varchar("whatsapp", { length: 20 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  donationMethods: json("donationMethods"),
  // Status & Verification
  status: mysqlEnum("status", ["draft", "pending", "approved", "rejected", "completed", "expired"]).default("draft").notNull(),
  verificationLevel: mysqlEnum("verificationLevel", ["unverified", "id_verified", "ngo_verified", "platform_verified"]).default("unverified").notNull(),
  adminNotes: text("adminNotes"),
  isSuccess: boolean("isSuccess").default(false).notNull(),
  viewCount: int("viewCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type HelpListing = typeof helpListings.$inferSelect;
export type InsertHelpListing = typeof helpListings.$inferInsert;

// Media files for listings
export const listingMedia = mysqlTable("listingMedia", {
  id: int("id").autoincrement().primaryKey(),
  listingId: int("listingId").notNull(),
  type: mysqlEnum("type", ["image", "video", "document"]).notNull(),
  url: text("url").notNull(),
  fileKey: varchar("fileKey", { length: 512 }).notNull(),
  filename: varchar("filename", { length: 255 }),
  mimeType: varchar("mimeType", { length: 100 }),
  isPrivate: boolean("isPrivate").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ListingMedia = typeof listingMedia.$inferSelect;

// Verification records
export const verificationRecords = mysqlTable("verificationRecords", {
  id: int("id").autoincrement().primaryKey(),
  listingId: int("listingId").notNull(),
  userId: int("userId").notNull(),
  idDocumentUrl: text("idDocumentUrl"),
  idDocumentKey: varchar("idDocumentKey", { length: 512 }),
  selfieUrl: text("selfieUrl"),
  selfieKey: varchar("selfieKey", { length: 512 }),
  ngoName: varchar("ngoName", { length: 255 }),
  ngoEndorsement: text("ngoEndorsement"),
  adminReviewStatus: mysqlEnum("adminReviewStatus", ["pending", "approved", "rejected"]).default("pending").notNull(),
  adminReviewNotes: text("adminReviewNotes"),
  reviewedBy: int("reviewedBy"),
  reviewedAt: timestamp("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VerificationRecord = typeof verificationRecords.$inferSelect;

// Donations
export const donations = mysqlTable("donations", {
  id: int("id").autoincrement().primaryKey(),
  listingId: int("listingId").notNull(),
  donorUserId: int("donorUserId"),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  isAnonymous: boolean("isAnonymous").default(false).notNull(),
  donorName: varchar("donorName", { length: 100 }),
  message: text("message"),
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Donation = typeof donations.$inferSelect;

// Reports
export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  listingId: int("listingId").notNull(),
  reporterUserId: int("reporterUserId"),
  reason: mysqlEnum("reason", ["fraud", "inappropriate", "duplicate", "misleading", "other"]).notNull(),
  description: text("description"),
  status: mysqlEnum("status", ["pending", "reviewed", "resolved", "dismissed"]).default("pending").notNull(),
  adminNotes: text("adminNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Report = typeof reports.$inferSelect;
