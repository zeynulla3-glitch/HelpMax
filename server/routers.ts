import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, adminProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { storagePut } from "./storage";
import { nanoid } from "nanoid";
import { eq, desc } from "drizzle-orm";
import { helpListings } from "../drizzle/schema";
import { getDb } from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  listings: router({
    // Public: get approved listings with filters
    list: publicProcedure.input(z.object({
      country: z.string().optional(),
      city: z.string().optional(),
      category: z.string().optional(),
      urgency: z.string().optional(),
      verifiedOnly: z.boolean().optional(),
      maxAmount: z.number().optional(),
      sortBy: z.string().optional(),
      limit: z.number().min(1).max(50).optional(),
      offset: z.number().min(0).optional(),
    }).optional()).query(async ({ input }) => {
      return db.getApprovedListings(input ?? {});
    }),

    // Public: get single listing
    getById: publicProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      const listing = await db.getHelpListingById(input.id);
      if (!listing) return null;
      // Increment view count
      await db.incrementViewCount(input.id);
      const media = await db.getListingMedia(input.id);
      const verification = await db.getVerificationWithMedia(input.id);
      const recentDonations = await db.getListingDonations(input.id, 5);
      const lastDonation = recentDonations.length > 0 ? recentDonations[0] : null;
      return { ...listing, media, verification, recentDonations, lastDonation };
    }),
    // Public: approved listings (for homepage)
    approved: publicProcedure.query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) return [];
      return db
        .select()
        .from(helpListings)
        .where(eq(helpListings.status, "approved"))
        .limit(6)
        .orderBy(desc(helpListings.createdAt));
    }),

    // Public: urgent listings
    urgent: publicProcedure.query(async ({ ctx }) => { return db.getUrgentListings(6);
    }),

    // Public: success stories
    successStories: publicProcedure.query(async () => {
      return db.getSuccessStories(6);
    }),

    // Protected: create listing
    create: protectedProcedure.input(z.object({
      title: z.string().min(3).max(255),
      category: z.enum(["medical", "disability", "children", "financial_crisis", "war_disaster", "elderly", "education", "housing", "other"]),
      urgency: z.enum(["normal", "urgent", "critical"]),
      country: z.string().min(1),
      city: z.string().min(1),
      region: z.string().optional(),
      institution: z.string().optional(),
      latitude: z.string().optional(),
      longitude: z.string().optional(),
      personName: z.string().optional(),
      personAge: z.number().min(0).max(150).optional(),
      personGender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
      backgroundStory: z.string().optional(),
      description: z.string().min(10),
      currentCondition: z.string().optional(),
      whyHelpNeeded: z.string().optional(),
      consequences: z.string().optional(),
      targetAmount: z.string(),
      currency: z.string().default("USD"),
      fundingPurpose: z.any().optional(),
      deadline: z.string().optional(),
      phone: z.string().optional(),
      whatsapp: z.string().optional(),
      contactEmail: z.string().optional(),
      donationMethods: z.any().optional(),
    })).mutation(async ({ ctx, input }) => {
      const listingId = await db.createHelpListing({
        title: input.title,
        category: input.category,
        urgency: input.urgency,
        country: input.country,
        city: input.city,
        region: input.region || undefined,
        institution: input.institution || undefined,
        personName: input.personName || undefined,
        personAge: input.personAge,
        personGender: input.personGender || undefined,
        backgroundStory: input.backgroundStory || undefined,
        description: input.description,
        currentCondition: input.currentCondition || undefined,
        whyHelpNeeded: input.whyHelpNeeded || undefined,
        consequences: input.consequences || undefined,
        targetAmount: parseFloat(input.targetAmount).toString(),
        currency: input.currency,
        fundingPurpose: input.fundingPurpose,
        deadline: input.deadline ? new Date(input.deadline) : undefined,
        phone: input.phone || undefined,
        whatsapp: input.whatsapp || undefined,
        contactEmail: input.contactEmail || undefined,
        donationMethods: input.donationMethods,
        userId: ctx.user.id,
        status: "pending",
      });
      return { id: listingId };
    }),

    // Protected: user's own listings
    myListings: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserListings(ctx.user.id);
    }),

    // Protected: upload media
    uploadMedia: protectedProcedure.input(z.object({
      listingId: z.number(),
      type: z.enum(["image", "video", "document"]),
      base64: z.string(),
      filename: z.string(),
      mimeType: z.string(),
      isPrivate: z.boolean().optional(),
    })).mutation(async ({ ctx, input }) => {
      const buffer = Buffer.from(input.base64, "base64");
      const fileKey = `listings/${input.listingId}/${nanoid()}-${input.filename}`;
      const { url } = await storagePut(fileKey, buffer, input.mimeType);
      await db.addListingMedia({
        listingId: input.listingId,
        type: input.type,
        url,
        fileKey,
        filename: input.filename,
        mimeType: input.mimeType,
        isPrivate: input.isPrivate ?? false,
      });
      return { url, fileKey };
    }),

    // Protected: submit verification
    submitVerification: protectedProcedure.input(z.object({
      listingId: z.number(),
      idDocBase64: z.string().optional(),
      idDocFilename: z.string().optional(),
      selfieBase64: z.string().optional(),
      selfieFilename: z.string().optional(),
      ngoName: z.string().optional(),
      ngoEndorsement: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      let idDocumentUrl, idDocumentKey, selfieUrl, selfieKey;
      if (input.idDocBase64 && input.idDocFilename) {
        const buf = Buffer.from(input.idDocBase64, "base64");
        const key = `verification/${input.listingId}/${nanoid()}-${input.idDocFilename}`;
        const res = await storagePut(key, buf, "image/jpeg");
        idDocumentUrl = res.url; idDocumentKey = res.key;
      }
      if (input.selfieBase64 && input.selfieFilename) {
        const buf = Buffer.from(input.selfieBase64, "base64");
        const key = `verification/${input.listingId}/${nanoid()}-${input.selfieFilename}`;
        const res = await storagePut(key, buf, "image/jpeg");
        selfieUrl = res.url; selfieKey = res.key;
      }
      await db.createVerification({
        listingId: input.listingId,
        userId: ctx.user.id,
        idDocumentUrl, idDocumentKey,
        selfieUrl, selfieKey,
        ngoName: input.ngoName,
        ngoEndorsement: input.ngoEndorsement,
      });
      // Update listing verification level
      let level: "id_verified" | "ngo_verified" = "id_verified";
      if (input.ngoName) level = "ngo_verified";
      await db.updateHelpListing(input.listingId, { verificationLevel: level });
      // Return verification data for immediate display
      const verification = await db.getVerificationWithMedia(input.listingId);
      return { success: true, verification };
    }),

    // Public: donate
    donate: publicProcedure.input(z.object({
      listingId: z.number(),
      amount: z.string(),
      currency: z.string().default("USD"),
      isAnonymous: z.boolean().default(false),
      donorName: z.string().optional(),
      message: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      const donationId = await db.createDonation({
        listingId: input.listingId,
        donorUserId: ctx.user?.id,
        amount: input.amount,
        currency: input.currency,
        isAnonymous: input.isAnonymous,
        donorName: input.donorName,
        message: input.message,
      });
      return { id: donationId };
    }),

    // Public: get donations for listing
    donations: publicProcedure.input(z.object({
      listingId: z.number(),
      limit: z.number().optional(),
    })).query(async ({ input }) => {
      return db.getListingDonations(input.listingId, input.limit ?? 20);
    }),

    // Protected: get media map for user's listings
    getListingMediaMap: protectedProcedure.query(async ({ ctx }) => {
      const listings = await db.getUserListings(ctx.user.id);
      const mediaMap: Record<number, any[]> = {};
      for (const listing of listings) {
        mediaMap[listing.id] = await db.getListingMedia(listing.id);
      }
      return mediaMap;
    }),

    // Public: get verification media for listing
    getVerificationMedia: publicProcedure.input(z.object({
      listingId: z.number(),
    })).query(async ({ input }) => {
      const verification = await db.getVerificationWithMedia(input.listingId);
      if (!verification) return null;
      return {
        id: verification.id,
        idDocumentUrl: verification.idDocumentUrl,
        selfieUrl: verification.selfieUrl,
        ngoName: verification.ngoName,
        adminReviewStatus: verification.adminReviewStatus,
        reviewedAt: verification.reviewedAt,
      };
    }),

    // Protected: report listing
    report: protectedProcedure.input(z.object({
      listingId: z.number(),
      reason: z.enum(["fraud", "inappropriate", "duplicate", "misleading", "other"]),
      description: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      await db.createReport({
        listingId: input.listingId,
        reporterUserId: ctx.user.id,
        reason: input.reason,
        description: input.description,
      });
      return { success: true };
    }),
  }),

  admin: router({
    stats: adminProcedure.query(async () => {
      return db.getAdminStats();
    }),

    listings: adminProcedure.input(z.object({
      status: z.string().optional(),
      limit: z.number().optional(),
      offset: z.number().optional(),
    }).optional()).query(async ({ input }) => {
      return db.getAllListingsAdmin(input ?? {});
    }),

    approveListing: adminProcedure.input(z.object({
      id: z.number(),
      notes: z.string().optional(),
    })).mutation(async ({ input }) => {
      await db.updateHelpListing(input.id, { status: "approved", adminNotes: input.notes });
      return { success: true };
    }),

    rejectListing: adminProcedure.input(z.object({
      id: z.number(),
      notes: z.string().optional(),
    })).mutation(async ({ input }) => {
      await db.updateHelpListing(input.id, { status: "rejected", adminNotes: input.notes });
      return { success: true };
    }),

    pendingVerifications: adminProcedure.query(async () => {
      const verifications = await db.getPendingVerifications();
      // Enrich with listing info
      const enriched = await Promise.all(
        verifications.map(async (v) => ({
          ...v,
          listing: await db.getHelpListingById(v.listingId),
        }))
      );
      return enriched;
    }),

    reviewVerification: adminProcedure.input(z.object({
      id: z.number(),
      status: z.enum(["approved", "rejected"]),
      notes: z.string().optional(),
    })).mutation(async ({ ctx, input }) => {
      await db.updateVerification(input.id, {
        adminReviewStatus: input.status,
        adminReviewNotes: input.notes,
        reviewedBy: ctx.user.id,
      });
      // If approved, update listing verification level to platform_verified
      if (input.status === "approved") {
        const verifications = await db.getPendingVerifications();
        const current = verifications.find(v => v.id === input.id);
        if (current) {
          await db.updateHelpListing(current.listingId, { verificationLevel: "platform_verified" });
        }
      }
      return { success: true };
    }),

    reports: adminProcedure.query(async () => {
      return db.getPendingReports();
    }),

    resolveReport: adminProcedure.input(z.object({
      id: z.number(),
      status: z.enum(["reviewed", "resolved", "dismissed"]),
      notes: z.string().optional(),
    })).mutation(async ({ input }) => {
      await db.updateReport(input.id, { status: input.status, adminNotes: input.notes });
      return { success: true };
    }),

    users: adminProcedure.query(async () => {
      return db.getAllUsers();
    }),
  }),
});

export type AppRouter = typeof appRouter;
