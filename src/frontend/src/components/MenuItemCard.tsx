import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import CustomizationModal from './CustomizationModal';
import type { MenuItem } from '../backend';

interface MenuItemCardProps {
  menuItem: MenuItem;
}

export default function MenuItemCard({ menuItem }: MenuItemCardProps) {
  const [showCustomization, setShowCustomization] = useState(false);

  const handleAddToCart = () => {
    if (menuItem.customizationOptions.length > 0) {
      setShowCustomization(true);
    } else {
      setShowCustomization(true);
    }
  };

  const imageUrl = menuItem.image?.getDirectURL() || '/assets/generated/restaurant-placeholder.dim_400x300.png';

  return (
    <>
      <Card className="overflow-hidden hover:shadow-md transition-shadow">
        <div className="aspect-video relative overflow-hidden bg-muted">
          <img src={imageUrl} alt={menuItem.name} className="w-full h-full object-cover" />
        </div>
        <CardContent className="p-4 space-y-3">
          <div>
            <h3 className="font-bold text-lg line-clamp-1">{menuItem.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">{menuItem.description}</p>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xl font-bold text-primary">${menuItem.price.toFixed(2)}</span>
            <Button onClick={handleAddToCart} size="sm">
              <Plus className="h-4 w-4 mr-1" />
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <CustomizationModal
        menuItem={menuItem}
        open={showCustomization}
        onClose={() => setShowCustomization(false)}
      />
    </>
  );
}
