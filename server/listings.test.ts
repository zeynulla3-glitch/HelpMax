import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock db module
vi.mock("./db", () => ({
  getApprovedListings: vi.fn().mockResolvedValue([
    {
      id: 1,
      title: "Medical Help Needed",
      category: "medical",
      urgency: "urgent",
      country: "Turkey",
      city: "Istanbul",
      targetAmount: "5000",
      collectedAmount: "1200",
      currency: "USD",
      status: "approved",
      verificationLevel: "id_verified",
      viewCount: 42,
      createdAt: new Date("2026-01-15"),
    },
    {
      id: 2,
      title: "Education Support",
      category: "education",
      urgency: "normal",
      country: "Azerbaijan",
      city: "Baku",
      targetAmount: "3000",
      collectedAmount: "500",
      currency: "EUR",
      status: "approved",
      verificationLevel: "unverified",
      viewCount: 18,
      createdAt: new Date("2026-01-20"),
    },
  ]),
  getHelpListingById: vi.fn().mockImplementation(async (id: number) => {
    if (id === 1) {
      return {
        id: 1,
        title: "Medical Help Needed",
        category: "medical",
        urgency: "urgent",
        country: "Turkey",
        city: "Istanbul",
        targetAmount: "5000",
        collectedAmount: "1200",
        currency: "USD",
        status: "approved",
        verificationLevel: "id_verified",
        viewCount: 42,
        description: "Need help for surgery",
        createdAt: new Date("2026-01-15"),
      };
    }
    return null;
  }),
  incrementViewCount: vi.fn().mockResolvedValue(undefined),
  getListingMedia: vi.fn().mockResolvedValue([]),
  getVerificationByListing: vi.fn().mockResolvedValue(null),
  getVerificationWithMedia: vi.fn().mockResolvedValue(null),
  getListingDonations: vi.fn().mockResolvedValue([]),
  getUrgentListings: vi.fn().mockResolvedValue([
    { id: 1, title: "Urgent Case", urgency: "critical" },
  ]),
  getSuccessStories: vi.fn().mockResolvedValue([
    { id: 3, title: "Success Story", status: "completed" },
  ]),
  createHelpListing: vi.fn().mockResolvedValue(10),
  getUserListings: vi.fn().mockResolvedValue([]),
  createDonation: vi.fn().mockResolvedValue(100),
  createReport: vi.fn().mockResolvedValue(1),
  getAdminStats: vi.fn().mockResolvedValue({
    totalListings: 50,
    pendingReview: 5,
    totalDonations: "25000",
    totalUsers: 120,
    pendingReports: 3,
  }),
  getAllListingsAdmin: vi.fn().mockResolvedValue([]),
  updateHelpListing: vi.fn().mockResolvedValue(undefined),
  getPendingVerifications: vi.fn().mockResolvedValue([]),
  updateVerification: vi.fn().mockResolvedValue(undefined),
  getPendingReports: vi.fn().mockResolvedValue([]),
  updateReport: vi.fn().mockResolvedValue(undefined),
  getAllUsers: vi.fn().mockResolvedValue([]),
  addListingMedia: vi.fn().mockResolvedValue(undefined),
  createVerification: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ url: "https://s3.example.com/file.jpg", key: "file.jpg" }),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createAuthContext(role: "user" | "admin" = "user"): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("listings.list", () => {
  it("returns approved listings without filters", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.listings.list();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(2);
    expect(result[0].title).toBe("Medical Help Needed");
  });

  it("accepts filter parameters", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.listings.list({
      country: "Turkey",
      category: "medical",
      urgency: "urgent",
    });
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("listings.getById", () => {
  it("returns listing with details for valid id", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.listings.getById({ id: 1 });
    expect(result).not.toBeNull();
    expect(result?.title).toBe("Medical Help Needed");
    expect(result?.media).toBeDefined();
    expect(result?.verification).toBeDefined();
  });

  it("returns null for non-existent listing", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.listings.getById({ id: 999 });
    expect(result).toBeNull();
  });
});

describe("listings.urgent", () => {
  it("returns urgent listings", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.listings.urgent();
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });
});

describe("listings.successStories", () => {
  it("returns success stories", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.listings.successStories();
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("listings.create", () => {
  it("creates a listing for authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.listings.create({
      title: "Need help for surgery",
      category: "medical",
      urgency: "urgent",
      country: "Turkey",
      city: "Istanbul",
      description: "I need help for an urgent surgery that I cannot afford.",
      targetAmount: "5000",
      currency: "USD",
    });
    expect(result).toEqual({ id: 10 });
  });

  it("rejects unauthenticated users", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.listings.create({
        title: "Need help for surgery",
        category: "medical",
        urgency: "urgent",
        country: "Turkey",
        city: "Istanbul",
        description: "I need help for an urgent surgery that I cannot afford.",
        targetAmount: "5000",
        currency: "USD",
      })
    ).rejects.toThrow();
  });

  it("validates minimum title length", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.listings.create({
        title: "Hi",
        category: "medical",
        urgency: "urgent",
        country: "Turkey",
        city: "Istanbul",
        description: "I need help for an urgent surgery that I cannot afford.",
        targetAmount: "5000",
        currency: "USD",
      })
    ).rejects.toThrow();
  });
});

describe("listings.donate", () => {
  it("allows public donations", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.listings.donate({
      listingId: 1,
      amount: "100",
      currency: "USD",
      isAnonymous: true,
    });
    expect(result).toEqual({ id: 100 });
  });

  it("allows named donations", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.listings.donate({
      listingId: 1,
      amount: "50",
      currency: "EUR",
      isAnonymous: false,
      donorName: "John Doe",
      message: "Stay strong!",
    });
    expect(result).toEqual({ id: 100 });
  });
});

describe("listings.report", () => {
  it("allows authenticated users to report", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.listings.report({
      listingId: 1,
      reason: "fraud",
      description: "Suspicious activity detected",
    });
    expect(result).toEqual({ success: true });
  });

  it("rejects unauthenticated reports", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.listings.report({
        listingId: 1,
        reason: "fraud",
      })
    ).rejects.toThrow();
  });
});

describe("admin.stats", () => {
  it("returns stats for admin users", async () => {
    const ctx = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.admin.stats();
    expect(result.totalListings).toBe(50);
    expect(result.pendingReview).toBe(5);
    expect(result.totalUsers).toBe(120);
  });

  it("rejects non-admin users", async () => {
    const ctx = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.stats()).rejects.toThrow();
  });

  it("rejects unauthenticated users", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);
    await expect(caller.admin.stats()).rejects.toThrow();
  });
});

describe("admin.approveListing", () => {
  it("allows admin to approve listing", async () => {
    const ctx = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.admin.approveListing({
      id: 1,
      notes: "Verified and approved",
    });
    expect(result).toEqual({ success: true });
  });

  it("rejects non-admin users", async () => {
    const ctx = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);
    await expect(
      caller.admin.approveListing({ id: 1 })
    ).rejects.toThrow();
  });
});

describe("admin.rejectListing", () => {
  it("allows admin to reject listing", async () => {
    const ctx = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.admin.rejectListing({
      id: 1,
      notes: "Insufficient evidence",
    });
    expect(result).toEqual({ success: true });
  });
});

describe("admin.resolveReport", () => {
  it("allows admin to resolve report", async () => {
    const ctx = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);
    const result = await caller.admin.resolveReport({
      id: 1,
      status: "resolved",
      notes: "Issue addressed",
    });
    expect(result).toEqual({ success: true });
  });
});
