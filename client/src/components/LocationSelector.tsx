import { useState, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { MapPin, Search, AlertCircle } from "lucide-react";


interface LocationSelectorProps {
  onLocationSelect: (location: { country: string; city: string; lat: number; lng: number }) => void;
  initialCountry?: string;
  initialCity?: string;
}

export default function LocationSelector({
  onLocationSelect,
  initialCountry = "",
  initialCity = "",
}: LocationSelectorProps) {
  const { t } = useI18n();
  const [country, setCountry] = useState(initialCountry);
  const [city, setCity] = useState(initialCity);
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!city || !country) {
      return;
    }

    setIsSearching(true);
    try {
      // Simulate geocoding API call
      // In production, use Google Maps Geocoding API or similar
      const mockResults = [
        {
          name: `${city}, ${country}`,
          lat: Math.random() * 180 - 90,
          lng: Math.random() * 360 - 180,
        },
      ];
      setSearchResults(mockResults);
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleLocationSelect = (result: any) => {
    setSelectedLocation({ lat: result.lat, lng: result.lng });
    onLocationSelect({
      country,
      city,
      lat: result.lat,
      lng: result.lng,
    });
    setShowMap(false);
  };

  return (
    <div className="space-y-4">
      {/* Search Form */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>{t("form_country")}</Label>
          <Input
            placeholder="Turkey"
            value={country}
            onChange={e => setCountry(e.target.value)}
            className="mt-2"
          />
        </div>
        <div>
          <Label>{t("form_city")}</Label>
          <Input
            placeholder="Istanbul"
            value={city}
            onChange={e => setCity(e.target.value)}
            className="mt-2"
          />
        </div>
      </div>

      {/* Search Button */}
      <Button
        onClick={handleSearch}
        disabled={isSearching || !city || !country}
        className="w-full bg-primary hover:bg-primary/90"
      >
        <Search className="w-4 h-4 mr-2" />
        {isSearching ? t("loading") : t("form_search_location")}
      </Button>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          {searchResults.map((result, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card
                className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => handleLocationSelect(result)}
              >
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      <div>
                        <p className="font-semibold text-sm">{result.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {result.lat.toFixed(4)}°, {result.lng.toFixed(4)}°
                        </p>
                      </div>
                    </div>
                    <Button size="sm" variant="ghost">
                      {t("form_select")}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Map Preview */}
      {selectedLocation && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold flex items-center gap-2">
              <MapPin className="w-4 h-4 text-hope" />
              {t("form_location_selected")}
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowMap(!showMap)}
            >
              {showMap ? t("form_hide_map") : t("form_show_map")}
            </Button>
          </div>

          {showMap && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-lg overflow-hidden border border-border"
            >
              <div className="h-64 bg-muted flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">{t("form_map_preview")}</p>
                  <p className="text-xs mt-1">
                    {selectedLocation.lat.toFixed(4)}°, {selectedLocation.lng.toFixed(4)}°
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex gap-2">
        <AlertCircle className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700">{t("form_location_info")}</p>
      </div>
    </div>
  );
}
