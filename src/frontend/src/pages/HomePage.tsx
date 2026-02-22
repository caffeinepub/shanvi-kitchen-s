import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import HeroSection from '../components/HeroSection';
import RestaurantCard from '../components/RestaurantCard';
import { useGetAllRestaurants } from '../hooks/useQueries';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();
  const { data: restaurants, isLoading, error } = useGetAllRestaurants();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    navigate({ to: '/restaurants', search: { q: query } });
  };

  const featuredRestaurants = restaurants?.slice(0, 8) || [];

  return (
    <div className="min-h-screen">
      <HeroSection onSearch={handleSearch} />

      <section className="container mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold mb-8 text-foreground">Featured Restaurants</h2>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Failed to load restaurants. Please try again later.</AlertDescription>
          </Alert>
        )}

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="h-48 w-full rounded-xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : featuredRestaurants.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No restaurants available yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id.toString()} restaurant={restaurant} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
