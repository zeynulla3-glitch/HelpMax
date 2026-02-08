import React from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Plus, Heart, Image as ImageIcon, AlertCircle, CheckCircle2, XCircle, Clock, Eye, Share2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils-format";

export default function MyListings() {
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const [activeTab, setActiveTab] = React.useState("pending");

  const { data: listings, isLoading } = trpc.listings.myListings.useQuery();
  const { data: mediaMap = {} } = trpc.listings.getListingMediaMap.useQuery() as any;

  const pendingListings = listings?.filter(l => l.status === "pending") ?? [];
  const approvedListings = listings?.filter(l => l.status === "approved") ?? [];
  const completedListings = listings?.filter(l => l.status === "completed") ?? [];
  const rejectedListings = listings?.filter(l => l.status === "rejected") ?? [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" />
            {t("admin_pending")}
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            {t("admin_approve")}
          </Badge>
        );
      case "completed":
        return (
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Success
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive">
            <XCircle className="w-3 h-3 mr-1" />
            {t("admin_reject")}
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const ListingItem = ({ listing, index }: { listing: any; index: number }) => {
    const media = (mediaMap as any)[listing.id] ?? [];
    const images = media.filter((m: any) => m.type === "image");
    const videos = media.filter((m: any) => m.type === "video");

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.05 }}
      >
        <Card className="overflow-hidden hover:shadow-lg transition-shadow">
          {/* Image Gallery */}
          {images.length > 0 && (
            <div className="relative h-48 bg-muted overflow-hidden">
              <img
                src={images[0].url}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
              {images.length > 1 && (
                <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-sm font-semibold">
                  +{images.length - 1}
                </div>
              )}
              {videos.length > 0 && (
                <div className="absolute bottom-2 right-2 bg-primary text-white px-2 py-1 rounded text-xs font-semibold">
                  {videos.length} Video
                </div>
              )}
            </div>
          )}

          <CardHeader>
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <CardTitle className="line-clamp-2">{listing.title}</CardTitle>
                <CardDescription className="mt-1">
                  {listing.city}, {listing.country}
                </CardDescription>
              </div>
              {getStatusBadge(listing.status)}
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Description */}
            <p className="text-sm text-muted-foreground line-clamp-2">{listing.description}</p>

            {/* Funding Progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Funding Progress</span>
                <span className="font-semibold">
                  {Math.round(((listing.raisedAmount || 0) / (listing.targetAmount || 1)) * 100)}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-primary to-hope h-2 rounded-full transition-all"
                  style={{
                    width: `${Math.min(((listing.raisedAmount || 0) / (listing.targetAmount || 1)) * 100, 100)}%`,
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{formatCurrency(listing.raisedAmount || "0", listing.currency)}</span>
                <span>{formatCurrency(listing.targetAmount, listing.currency)}</span>
              </div>
            </div>

            {/* Meta Info */}
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="flex items-center gap-1 text-muted-foreground">
                <Eye className="w-4 h-4" />
                <span>{listing.viewCount || 0} views</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <ImageIcon className="w-4 h-4" />
                <span>{images.length} images</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Heart className="w-4 h-4" />
                <span>{listing.donationCount || 0} donors</span>
              </div>
            </div>

            {/* Media Gallery Preview */}
            {media.length > 0 && (
              <div className="border-t pt-3">
                <p className="text-xs font-semibold text-muted-foreground mb-2">Media ({media.length})</p>
                <div className="grid grid-cols-4 gap-2">
                  {media.slice(0, 4).map((m: any, idx: number) => (
                    <div
                      key={idx}
                      className="relative aspect-square rounded overflow-hidden bg-muted"
                    >
                      {m.type === "image" ? (
                        <img
                          src={m.url}
                          alt={`Media ${idx + 1}`}
                          className="w-full h-full object-cover hover:scale-110 transition-transform cursor-pointer"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-muted">
                          <span className="text-xs font-semibold text-muted-foreground">Video</span>
                        </div>
                      )}
                    </div>
                  ))}
                  {media.length > 4 && (
                    <div className="relative aspect-square rounded overflow-hidden bg-muted flex items-center justify-center">
                      <span className="text-xs font-semibold text-muted-foreground">+{media.length - 4}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-3 border-t">
              <Link href={`/listing/${listing.id}`} className="flex-1">
                <Button size="sm" variant="outline" className="w-full">
                  <Eye className="w-4 h-4 mr-1" />
                  View
                </Button>
              </Link>
              {listing.status === "pending" && (
                <Button size="sm" variant="ghost" className="flex-1">
                  <Share2 className="w-4 h-4 mr-1" />
                  Share
                </Button>
              )}
              {listing.status === "rejected" && (
                <Link href="/create" className="flex-1">
                  <Button size="sm" variant="outline" className="w-full">
                    <Plus className="w-4 h-4 mr-1" />
                    New
                  </Button>
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="container">
          <Skeleton className="h-10 w-64 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map(i => (
              <Skeleton key={i} className="h-96 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8 flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{t("nav_my_listings")}</h1>
            <p className="text-muted-foreground">Manage and track your help requests</p>
          </div>
          <Link href="/create">
            <Button className="bg-gradient-to-r from-primary to-hope hover:opacity-90 text-white">
              <Plus className="w-4 h-4 mr-2" />
              {t("nav_create")}
            </Button>
          </Link>
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="pending">
              {t("admin_pending")} ({pendingListings.length})
            </TabsTrigger>
            <TabsTrigger value="approved">
              {t("admin_approve")} ({approvedListings.length})
            </TabsTrigger>
            <TabsTrigger value="completed">
              Success ({completedListings.length})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              {t("admin_reject")} ({rejectedListings.length})
            </TabsTrigger>
          </TabsList>

          {/* Pending */}
          <TabsContent value="pending" className="mt-8">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-96 rounded-xl" />
                ))}
              </div>
            ) : pendingListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pendingListings.map((listing, idx) => (
                  <ListingItem key={listing.id} listing={listing} index={idx} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16">
                <AlertCircle className="w-12 h-12 text-muted-foreground/30 mb-4" />
                <p className="text-lg font-semibold text-foreground mb-2">{t("no_results")}</p>
                <p className="text-sm text-muted-foreground mb-4">No pending listings yet</p>
                <Link href="/create">
                  <Button>{t("nav_create")}</Button>
                </Link>
              </div>
            )}
          </TabsContent>

          {/* Approved */}
          <TabsContent value="approved" className="mt-8">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-96 rounded-xl" />
                ))}
              </div>
            ) : approvedListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {approvedListings.map((listing, idx) => (
                  <ListingItem key={listing.id} listing={listing} index={idx} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16">
                <CheckCircle2 className="w-12 h-12 text-muted-foreground/30 mb-4" />
                <p className="text-lg font-semibold text-foreground mb-2">{t("no_results")}</p>
                <p className="text-sm text-muted-foreground">No approved listings yet</p>
              </div>
            )}
          </TabsContent>

          {/* Completed */}
          <TabsContent value="completed" className="mt-8">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-96 rounded-xl" />
                ))}
              </div>
            ) : completedListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {completedListings.map((listing, idx) => (
                  <ListingItem key={listing.id} listing={listing} index={idx} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16">
                <Heart className="w-12 h-12 text-muted-foreground/30 mb-4" />
                <p className="text-lg font-semibold text-foreground mb-2">{t("no_results")}</p>
                <p className="text-sm text-muted-foreground">No completed listings yet</p>
              </div>
            )}
          </TabsContent>

          {/* Rejected */}
          <TabsContent value="rejected" className="mt-8">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="h-96 rounded-xl" />
                ))}
              </div>
            ) : rejectedListings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {rejectedListings.map((listing, idx) => (
                  <ListingItem key={listing.id} listing={listing} index={idx} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16">
                <XCircle className="w-12 h-12 text-muted-foreground/30 mb-4" />
                <p className="text-lg font-semibold text-foreground mb-2">{t("no_results")}</p>
                <p className="text-sm text-muted-foreground">No rejected listings</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
