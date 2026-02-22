import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetRestaurantById } from '../hooks/useQueries';
import MenuItemCard from '../components/MenuItemCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Clock, Star, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { MenuItem } from '../backend';

export default function RestaurantDetailPage() {
  const { id } = useParams({ strict: false }) as { id: string };
  const navigate = useNavigate();
  const { data: restaurant, isLoading, error } = useGetRestaurantById(BigInt(id));

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-64 w-full rounded-xl mb-8" />
        <Skeleton className="h-8 w-1/3 mb-4" />
        <Skeleton className="h-4 w-2/3 mb-8" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !restaurant) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Restaurant not found or failed to load.</AlertDescription>
        </Alert>
      </div>
    );
  }

  // Group menu items by category
  const menuByCategory = restaurant.menuItems.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, MenuItem[]>);

  return (
    <div className="min-h-screen">
      {/* Restaurant Header */}
      <div className="bg-gradient-to-br from-primary/10 to-destructive/10 border-b">
        <div className="container mx-auto px-4 py-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate({ to: '/restaurants' })}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Restaurants
          </Button>

          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="flex-1">
              <h1 className="text-4xl font-bold mb-3">{restaurant.name}</h1>
              <p className="text-muted-foreground text-lg mb-4">{restaurant.description}</p>

              <div className="flex flex-wrap gap-2 mb-4">
                {restaurant.cuisineTypes.map((cuisine) => (
                  <Badge key={cuisine} variant="secondary" className="capitalize">
                    {cuisine}
                  </Badge>
                ))}
              </div>

              <div className="flex items-center gap-6 text-sm">
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 fill-primary text-primary" />
                  <span className="font-semibold">{restaurant.rating.toFixed(1)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <span>{restaurant.deliveryTimeMinutes.toString()} mins</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="container mx-auto px-4 py-8">
        {restaurant.menuItems.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No menu items available yet.</p>
          </div>
        ) : (
          <div className="space-y-12">
            {Object.entries(menuByCategory).map(([category, items]) => (
              <section key={category}>
                <h2 className="text-2xl font-bold mb-6 capitalize">{category}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.map((item) => (
                    <MenuItemCard key={item.id.toString()} menuItem={item} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
