import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { CuisineType } from '../backend';

interface FilterSidebarProps {
  selectedCuisines: CuisineType[];
  onCuisinesChange: (cuisines: CuisineType[]) => void;
  ratingRange: [number, number];
  onRatingChange: (range: [number, number]) => void;
  deliveryTimeRange: [number, number];
  onDeliveryTimeChange: (range: [number, number]) => void;
}

const cuisineOptions = Object.values(CuisineType);

export default function FilterSidebar({
  selectedCuisines,
  onCuisinesChange,
  ratingRange,
  onRatingChange,
  deliveryTimeRange,
  onDeliveryTimeChange,
}: FilterSidebarProps) {
  const handleCuisineToggle = (cuisine: CuisineType) => {
    if (selectedCuisines.includes(cuisine)) {
      onCuisinesChange(selectedCuisines.filter((c) => c !== cuisine));
    } else {
      onCuisinesChange([...selectedCuisines, cuisine]);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold mb-3">Cuisine Type</h3>
        <div className="space-y-2">
          {cuisineOptions.map((cuisine) => (
            <div key={cuisine} className="flex items-center space-x-2">
              <Checkbox
                id={cuisine}
                checked={selectedCuisines.includes(cuisine)}
                onCheckedChange={() => handleCuisineToggle(cuisine)}
              />
              <label
                htmlFor={cuisine}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer capitalize"
              >
                {cuisine}
              </label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      <div>
        <div className="flex items-center justify-between mb-3">
          <Label>Rating</Label>
          <span className="text-sm text-muted-foreground">
            {ratingRange[0].toFixed(1)} - {ratingRange[1].toFixed(1)}
          </span>
        </div>
        <Slider
          min={0}
          max={5}
          step={0.5}
          value={ratingRange}
          onValueChange={(value) => onRatingChange(value as [number, number])}
        />
      </div>

      <Separator />

      <div>
        <div className="flex items-center justify-between mb-3">
          <Label>Delivery Time (mins)</Label>
          <span className="text-sm text-muted-foreground">
            {deliveryTimeRange[0]} - {deliveryTimeRange[1]}
          </span>
        </div>
        <Slider
          min={0}
          max={120}
          step={5}
          value={deliveryTimeRange}
          onValueChange={(value) => onDeliveryTimeChange(value as [number, number])}
        />
      </div>
    </div>
  );
}
