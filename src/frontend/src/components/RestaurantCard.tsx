import { useNavigate } from '@tanstack/react-router';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Clock } from 'lucide-react';
import type { Restaurant } from '../backend';

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export default function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const navigate = useNavigate();

  return (
    <Card
      className="overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
      onClick={() => navigate({ to: `/restaurant/${restaurant.id.toString()}` })}
    >
      <div className="aspect-video relative overflow-hidden bg-muted">
        <img
          src="/assets/generated/restaurant-placeholder.dim_400x300.png"
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
      </div>
      <CardContent className="p-4 space-y-2">
        <h3 className="font-bold text-lg line-clamp-1">{restaurant.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{restaurant.description}</p>

        <div className="flex flex-wrap gap-1">
          {restaurant.cuisineTypes.slice(0, 3).map((cuisine) => (
            <Badge key={cuisine} variant="secondary" className="text-xs capitalize">
              {cuisine}
            </Badge>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-primary text-primary" />
            <span className="font-semibold text-sm">{restaurant.rating.toFixed(1)}</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span className="text-sm">{restaurant.deliveryTimeMinutes.toString()} mins</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
