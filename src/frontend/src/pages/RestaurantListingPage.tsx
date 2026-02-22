import { useState, useMemo } from 'react';
import { useSearch } from '@tanstack/react-router';
import RestaurantCard from '../components/RestaurantCard';
import FilterSidebar from '../components/FilterSidebar';
import SortingDropdown from '../components/SortingDropdown';
import { useGetAllRestaurants } from '../hooks/useQueries';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import type { CuisineType, Restaurant } from '../backend';

type SortOption = 'popularity' | 'rating' | 'deliveryTime' | 'cost';

export default function RestaurantListingPage() {
  const searchParams = useSearch({ strict: false }) as { q?: string };
  const { data: restaurants, isLoading, error } = useGetAllRestaurants();
  const [selectedCuisines, setSelectedCuisines] = useState<CuisineType[]>([]);
  const [ratingRange, setRatingRange] = useState<[number, number]>([0, 5]);
  const [deliveryTimeRange, setDeliveryTimeRange] = useState<[number, number]>([0, 120]);
  const [sortBy, setSortBy] = useState<SortOption>('popularity');

  const filteredAndSortedRestaurants = useMemo(() => {
    if (!restaurants) return [];

    let filtered = restaurants.filter((restaurant) => {
      // Search query filter
      if (searchParams.q) {
        const query = searchParams.q.toLowerCase();
        const matchesName = restaurant.name.toLowerCase().includes(query);
        const matchesCuisine = restaurant.cuisineTypes.some((c) => c.toLowerCase().includes(query));
        if (!matchesName && !matchesCuisine) return false;
      }

      // Cuisine filter
      if (selectedCuisines.length > 0) {
        const hasCuisine = restaurant.cuisineTypes.some((c) => selectedCuisines.includes(c));
        if (!hasCuisine) return false;
      }

      // Rating filter
      if (restaurant.rating < ratingRange[0] || restaurant.rating > ratingRange[1]) {
        return false;
      }

      // Delivery time filter
      const deliveryTime = Number(restaurant.deliveryTimeMinutes);
      if (deliveryTime < deliveryTimeRange[0] || deliveryTime > deliveryTimeRange[1]) {
        return false;
      }

      return true;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.rating - a.rating;
        case 'deliveryTime':
          return Number(a.deliveryTimeMinutes) - Number(b.deliveryTimeMinutes);
        case 'cost':
          return 0; // Could calculate average menu item price
        case 'popularity':
        default:
          return b.rating - a.rating; // Use rating as popularity proxy
      }
    });

    return filtered;
  }, [restaurants, searchParams.q, selectedCuisines, ratingRange, deliveryTimeRange, sortBy]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">
          {searchParams.q ? `Results for "${searchParams.q}"` : 'All Restaurants'}
        </h1>
        <div className="flex items-center gap-4">
          <SortingDropdown value={sortBy} onChange={setSortBy} />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="lg:hidden">
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <FilterSidebar
                selectedCuisines={selectedCuisines}
                onCuisinesChange={setSelectedCuisines}
                ratingRange={ratingRange}
                onRatingChange={setRatingRange}
                deliveryTimeRange={deliveryTimeRange}
                onDeliveryTimeChange={setDeliveryTimeRange}
              />
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="flex gap-8">
        <aside className="hidden lg:block w-64 flex-shrink-0">
          <div className="sticky top-24">
            <FilterSidebar
              selectedCuisines={selectedCuisines}
              onCuisinesChange={setSelectedCuisines}
              ratingRange={ratingRange}
              onRatingChange={setRatingRange}
              deliveryTimeRange={deliveryTimeRange}
              onDeliveryTimeChange={setDeliveryTimeRange}
            />
          </div>
        </aside>

        <div className="flex-1">
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>Failed to load restaurants. Please try again later.</AlertDescription>
            </Alert>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-48 w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredAndSortedRestaurants.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">No restaurants match your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAndSortedRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id.toString()} restaurant={restaurant} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
