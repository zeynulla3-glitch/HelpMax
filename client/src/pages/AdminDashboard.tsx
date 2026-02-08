import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { BarChart3, Users, Heart, AlertTriangle, CheckCircle2, XCircle, Eye, Image, FileText, ExternalLink } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils-format";
import { Link } from "wouter";

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const [selectedListing, setSelectedListing] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [detailListing, setDetailListing] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("pending");

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container">
          <Skeleton className="h-10 w-64 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  // Check if user is admin
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center p-8"
        >
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
            <XCircle className="w-8 h-8 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
          <p className="text-muted-foreground mb-4">You need admin privileges to access this page.</p>
          <Link href="/">
            <Button variant="outline">Go Home</Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  const { data: stats, isLoading: statsLoading } = trpc.admin.stats.useQuery();
  const { data: adminListingsData, isLoading: listingsLoading, refetch: refetchListings } = trpc.admin.listings.useQuery({});
  const adminListings = (adminListingsData as any)?.listings ?? adminListingsData ?? [];
  const { data: reports = [], refetch: refetchReports } = trpc.admin.reports.useQuery() as any;
  const approveMutation = trpc.admin.approveListing.useMutation();
  const rejectMutation = trpc.admin.rejectListing.useMutation();
  const resolveReportMutation = trpc.admin.resolveReport.useMutation();

  const pendingListings = adminListings.filter((l: any) => l.status === "pending");
  const allListings = adminListings;

  const handleApprove = async (listingId: number) => {
    try {
      await approveMutation.mutateAsync({ id: listingId });
      toast.success("Listing approved successfully");
      setDetailListing(null);
      refetchListings();
    } catch (error) {
      toast.error(t("error"));
    }
  };

  const handleReject = async (listingId: number) => {
    if (!rejectionReason) {
      toast.error("Please provide a reason for rejection");
      return;
    }
    try {
      await rejectMutation.mutateAsync({ id: listingId, notes: rejectionReason });
      toast.success("Listing rejected");
      setSelectedListing(null);
      setDetailListing(null);
      setRejectionReason("");
      refetchListings();
    } catch (error) {
      toast.error(t("error"));
    }
  };

  const handleResolveReport = async (reportId: number, status: "resolved" | "dismissed") => {
    try {
      await resolveReportMutation.mutateAsync({ id: reportId, status });
      toast.success(`Report ${status}`);
      refetchReports();
    } catch (error) {
      toast.error(t("error"));
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case "approved":
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{t("admin_dashboard")}</h1>
          <p className="text-muted-foreground">Manage listings, reports, and platform operations</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { icon: Heart, label: t("admin_total_listings"), value: stats?.totalListings ?? 0, color: "text-primary" },
            { icon: AlertTriangle, label: t("admin_pending_review"), value: stats?.pendingListings ?? 0, color: "text-yellow-600" },
            { icon: Users, label: t("admin_total_users"), value: stats?.totalUsers ?? 0, color: "text-blue-600" },
            { icon: AlertTriangle, label: t("admin_pending_reports"), value: stats?.totalReports ?? 0, color: "text-red-600" },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                      <p className="text-3xl font-bold">{stat.value}</p>
                    </div>
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      <stat.icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pending">
              {t("admin_pending")} ({pendingListings.length})
            </TabsTrigger>
            <TabsTrigger value="all">
              All Listings ({allListings.length})
            </TabsTrigger>
            <TabsTrigger value="reports">
              {t("admin_reports")} ({reports.length})
            </TabsTrigger>
          </TabsList>

          {/* Pending Listings */}
          <TabsContent value="pending" className="mt-8">
            <div className="space-y-4">
              {listingsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 rounded-xl" />)}
                </div>
              ) : pendingListings.length > 0 ? (
                pendingListings.map((listing: any, idx: number) => (
                  <motion.div
                    key={listing.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg">{listing.title}</CardTitle>
                            <CardDescription className="mt-1">
                              {listing.city}, {listing.country} &middot; {listing.category} &middot; {listing.urgency}
                            </CardDescription>
                          </div>
                          {getStatusBadge(listing.status)}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{listing.description}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                          <span>Target: {formatCurrency(listing.targetAmount, listing.currency)}</span>
                          {listing.personName && <span>Person: {listing.personName}</span>}
                        </div>
                        <div className="flex gap-2 flex-wrap">
                          <Button
                            size="sm"
                            className="bg-hope hover:bg-hope/90 text-white"
                            onClick={() => handleApprove(listing.id)}
                            disabled={approveMutation.isPending}
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            {t("admin_approve")}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setSelectedListing(listing)}
                            disabled={rejectMutation.isPending}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            {t("admin_reject")}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setDetailListing(listing)}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View Details
                          </Button>
                          <Link href={`/listing/${listing.id}`}>
                            <Button size="sm" variant="ghost">
                              <ExternalLink className="w-4 h-4 mr-1" />
                              Open Page
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <Card>
                  <CardContent className="pt-6 text-center text-muted-foreground py-12">
                    <CheckCircle2 className="w-12 h-12 mx-auto mb-4 opacity-30" />
                    <p className="text-lg font-medium">No pending listings</p>
                    <p className="text-sm">All listings have been reviewed</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* All Listings */}
          <TabsContent value="all" className="mt-8">
            <div className="space-y-4">
              {listingsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
                </div>
              ) : allListings.length > 0 ? (
                allListings.map((listing: any, idx: number) => (
                  <motion.div
                    key={listing.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.03 }}
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold truncate">{listing.title}</h3>
                              {getStatusBadge(listing.status)}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {listing.city}, {listing.country} &middot; {listing.category}
                            </p>
                            <p className="text-sm text-muted-foreground mt-1">
                              Target: {formatCurrency(listing.targetAmount, listing.currency)} &middot; Raised: {formatCurrency(listing.raisedAmount || "0", listing.currency)}
                            </p>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            {listing.status === "pending" && (
                              <>
                                <Button size="sm" className="bg-hope hover:bg-hope/90 text-white" onClick={() => handleApprove(listing.id)}>
                                  <CheckCircle2 className="w-4 h-4" />
                                </Button>
                                <Button size="sm" variant="destructive" onClick={() => setSelectedListing(listing)}>
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                            <Button size="sm" variant="outline" onClick={() => setDetailListing(listing)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <Card>
                  <CardContent className="pt-6 text-center text-muted-foreground py-12">
                    {t("no_results")}
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Reports */}
          <TabsContent value="reports" className="mt-8">
            <div className="space-y-4">
              {reports && reports.length > 0 ? (
                reports.map((report: any, idx: number) => (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-base">{report.listingTitle || `Listing #${report.listingId}`}</CardTitle>
                            <CardDescription>
                              Reported by: {report.reporterName || "Anonymous"} &middot; Reason: {report.reason}
                            </CardDescription>
                          </div>
                          <Badge variant="destructive">Reported</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {report.description && (
                          <p className="text-sm text-muted-foreground mb-4">{report.description}</p>
                        )}
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleResolveReport(report.id, "resolved")}
                            disabled={resolveReportMutation.isPending}
                          >
                            Take Action
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleResolveReport(report.id, "dismissed")}
                            disabled={resolveReportMutation.isPending}
                          >
                            Dismiss
                          </Button>
                          <Link href={`/listing/${report.listingId}`}>
                            <Button size="sm" variant="ghost">
                              <ExternalLink className="w-4 h-4 mr-1" />
                              View Listing
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              ) : (
                <Card>
                  <CardContent className="pt-6 text-center text-muted-foreground py-12">
                    <CheckCircle2 className="w-12 h-12 mx-auto mb-4 opacity-30" />
                    <p className="text-lg font-medium">No reports</p>
                    <p className="text-sm">No reports to review at this time</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Rejection Dialog */}
      <Dialog open={!!selectedListing} onOpenChange={() => setSelectedListing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("admin_reject")}: {selectedListing?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Textarea
              placeholder="Reason for rejection..."
              value={rejectionReason}
              onChange={e => setRejectionReason(e.target.value)}
              className="min-h-[100px]"
            />
            <div className="flex gap-2">
              <Button
                variant="destructive"
                onClick={() => handleReject(selectedListing?.id)}
                disabled={rejectMutation.isPending}
              >
                {rejectMutation.isPending ? t("loading") : t("admin_reject")}
              </Button>
              <Button variant="outline" onClick={() => setSelectedListing(null)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!detailListing} onOpenChange={() => setDetailListing(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">{detailListing?.title}</DialogTitle>
          </DialogHeader>
          {detailListing && (
            <div className="space-y-6">
              {/* Status & Meta */}
              <div className="flex flex-wrap gap-2">
                {getStatusBadge(detailListing.status)}
                <Badge variant="outline">{detailListing.category}</Badge>
                <Badge variant={detailListing.urgency === "critical" ? "destructive" : "secondary"}>
                  {detailListing.urgency}
                </Badge>
              </div>

              {/* Location */}
              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Location & Person
                </h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><span className="text-muted-foreground">Country:</span> {detailListing.country}</div>
                  <div><span className="text-muted-foreground">City:</span> {detailListing.city}</div>
                  {detailListing.personName && (
                    <div><span className="text-muted-foreground">Person:</span> {detailListing.personName}</div>
                  )}
                  {detailListing.personAge && (
                    <div><span className="text-muted-foreground">Age:</span> {detailListing.personAge}</div>
                  )}
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="font-semibold mb-2">Description</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{detailListing.description}</p>
              </div>

              {/* Background Story */}
              {detailListing.backgroundStory && (
                <div>
                  <h4 className="font-semibold mb-2">Background Story</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">{detailListing.backgroundStory}</p>
                </div>
              )}

              {/* Funding */}
              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="font-semibold mb-2">Funding</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><span className="text-muted-foreground">Target:</span> {formatCurrency(detailListing.targetAmount, detailListing.currency)}</div>
                  <div><span className="text-muted-foreground">Raised:</span> {formatCurrency(detailListing.raisedAmount || "0", detailListing.currency)}</div>
                </div>
              </div>

              {/* Contact */}
              {(detailListing.phone || detailListing.whatsapp || detailListing.contactEmail) && (
                <div className="bg-muted/50 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">Contact Info</h4>
                  <div className="space-y-1 text-sm">
                    {detailListing.phone && <div><span className="text-muted-foreground">Phone:</span> {detailListing.phone}</div>}
                    {detailListing.whatsapp && <div><span className="text-muted-foreground">WhatsApp:</span> {detailListing.whatsapp}</div>}
                    {detailListing.contactEmail && <div><span className="text-muted-foreground">Email:</span> {detailListing.contactEmail}</div>}
                  </div>
                </div>
              )}

              {/* Actions */}
              {detailListing.status === "pending" && (
                <div className="flex gap-2 pt-4 border-t">
                  <Button
                    className="bg-hope hover:bg-hope/90 text-white flex-1"
                    onClick={() => handleApprove(detailListing.id)}
                    disabled={approveMutation.isPending}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    {t("admin_approve")}
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1"
                    onClick={() => {
                      setSelectedListing(detailListing);
                      setDetailListing(null);
                    }}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    {t("admin_reject")}
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
