import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { CATEGORIES, URGENCY_LEVELS, CURRENCIES } from "@shared/types";
import ListingCard from "@/components/ListingCard";
import ListingCardSkeleton from "@/components/ListingCardSkeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";

export default function Browse() {
  const { t } = useI18n();
  const [filters, setFilters] = useState({
    country: "",
    city: "",
    category: "",
    urgency: "",
    verifiedOnly: false,
    sortBy: "recent",
  });
  const [searchTerm, setSearchTerm] = useState("");

  const { data, isLoading } = trpc.listings.list.useQuery(filters);
  const listings = data?.listings ?? [];

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      country: "",
      city: "",
      category: "",
      urgency: "",
      verifiedOnly: false,
      sortBy: "recent",
    });
    setSearchTerm("");
  };

  const isFiltered = Object.values(filters).some(v => v) || searchTerm;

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
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{t("nav_browse")}</h1>
          <p className="text-muted-foreground">{t("section_verified_desc")}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="lg:col-span-1"
          >
            <div className="bg-card rounded-2xl border border-border/60 p-6 sticky top-24 space-y-6">
              <div>
                <h3 className="font-semibold mb-4 flex items-center justify-between">
                  {t("filter_sort")}
                  {isFiltered && (
                    <button
                      onClick={clearFilters}
                      className="text-xs text-primary hover:text-primary/80 flex items-center gap-1"
                    >
                      <X className="w-3 h-3" />
                      {t("filter_clear")}
                    </button>
                  )}
                </h3>
                <Select value={filters.sortBy} onValueChange={v => handleFilterChange("sortBy", v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recent">{t("filter_recent")}</SelectItem>
                    <SelectItem value="urgent">{t("filter_urgent_first")}</SelectItem>
                    <SelectItem value="amount_remaining">{t("filter_amount")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-semibold mb-3 block">{t("filter_country")}</label>
                <Input
                  placeholder="e.g., Turkey"
                  value={filters.country}
                  onChange={e => handleFilterChange("country", e.target.value)}
                  className="h-9"
                />
              </div>

              <div>
                <label className="text-sm font-semibold mb-3 block">{t("filter_city")}</label>
                <Input
                  placeholder="e.g., Istanbul"
                  value={filters.city}
                  onChange={e => handleFilterChange("city", e.target.value)}
                  className="h-9"
                />
              </div>

              <div>
                <label className="text-sm font-semibold mb-3 block">{t("filter_category")}</label>
                <Select value={filters.category} onValueChange={v => handleFilterChange("category", v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t("filter_all")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">{t("filter_all")}</SelectItem>
                    {CATEGORIES.map(cat => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {t(cat.labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-semibold mb-3 block">{t("filter_urgency")}</label>
                <Select value={filters.urgency} onValueChange={v => handleFilterChange("urgency", v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t("filter_all")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">{t("filter_all")}</SelectItem>
                    {URGENCY_LEVELS.map(urg => (
                      <SelectItem key={urg.value} value={urg.value}>
                        {t(urg.labelKey)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="verified"
                  checked={filters.verifiedOnly}
                  onCheckedChange={v => handleFilterChange("verifiedOnly", v)}
                />
                <Label htmlFor="verified" className="text-sm cursor-pointer">
                  {t("filter_verified")}
                </Label>
              </div>
            </div>
          </motion.div>

          {/* Results */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="lg:col-span-3"
          >
            {/* Results count */}
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {data?.total ?? 0} {t("filter_results")}
              </p>
            </div>

            {/* Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <ListingCardSkeleton key={i} />
                ))}
              </div>
            ) : listings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {listings.map((listing, idx) => (
                  <ListingCard key={listing.id} listing={listing} index={idx} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-16">
                <Search className="w-12 h-12 text-muted-foreground/30 mb-4" />
                <p className="text-lg font-semibold text-foreground mb-2">{t("no_results")}</p>
                <p className="text-muted-foreground">{t("filter_clear")}</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
