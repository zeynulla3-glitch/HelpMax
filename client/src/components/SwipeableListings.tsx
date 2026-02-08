import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { Link } from "wouter";
import ListingCard from "@/components/ListingCard";

interface SwipeableListingsProps {
  listings: any[];
  isLoading: boolean;
}

export default function SwipeableListings({ listings, isLoading }: SwipeableListingsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!listings || listings.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 text-muted-foreground">
        <p>No listings available</p>
      </div>
    );
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? listings.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === listings.length - 1 ? 0 : prev + 1));
  };

  // Show 3 cards at a time on desktop, 1 on mobile
  const visibleCards = 3;
  const visibleListings = [];
  for (let i = 0; i < visibleCards && i < listings.length; i++) {
    visibleListings.push(listings[(currentIndex + i) % listings.length]);
  }

  return (
    <div className="relative">
      {/* Desktop: Show 3 cards side by side */}
      <div className="hidden lg:grid lg:grid-cols-3 gap-6 px-4">
        <AnimatePresence mode="wait">
          {visibleListings.map((listing, idx) => (
            <motion.div
              key={`${currentIndex}-${idx}`}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
            >
              <ListingCard listing={listing} index={idx} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Tablet: Show 2 cards side by side */}
      <div className="hidden md:grid md:grid-cols-2 lg:hidden gap-6 px-4">
        <AnimatePresence mode="wait">
          {visibleListings.slice(0, 2).map((listing, idx) => (
            <motion.div
              key={`${currentIndex}-${idx}`}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
            >
              <ListingCard listing={listing} index={idx} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Mobile: Show 1 card */}
      <div className="md:hidden px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ duration: 0.3 }}
          >
            <ListingCard listing={visibleListings[0]} index={0} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      {listings.length > visibleCards && (
        <>
          <button
            onClick={handlePrev}
            className="absolute -left-6 top-1/2 -translate-y-1/2 bg-primary hover:bg-primary/90 text-white p-3 rounded-full shadow-lg transition-all hover:scale-110 z-10 hidden lg:flex items-center justify-center"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={handleNext}
            className="absolute -right-6 top-1/2 -translate-y-1/2 bg-primary hover:bg-primary/90 text-white p-3 rounded-full shadow-lg transition-all hover:scale-110 z-10 hidden lg:flex items-center justify-center"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Mobile navigation */}
          <div className="md:hidden flex gap-3 mt-6 justify-center">
            <button
              onClick={handlePrev}
              className="bg-primary hover:bg-primary/90 text-white p-2 rounded-full transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              {listings.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentIndex ? "bg-primary w-6" : "bg-muted w-2"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={handleNext}
              className="bg-primary hover:bg-primary/90 text-white p-2 rounded-full transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </>
      )}

      {/* Indicator */}
      <div className="hidden lg:flex justify-center mt-6 gap-2">
        {listings.map((_, idx) => (
          <motion.button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-2 rounded-full transition-all ${
              idx >= currentIndex && idx < currentIndex + visibleCards
                ? "bg-primary w-6"
                : "bg-muted w-2"
            }`}
            whileHover={{ scale: 1.2 }}
          />
        ))}
      </div>
    </div>
  );
}
