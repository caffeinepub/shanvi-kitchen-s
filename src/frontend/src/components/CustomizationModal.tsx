import { useState } from 'react';
import { useCart } from '../context/CartContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import type { MenuItem } from '../backend';

interface CustomizationModalProps {
  menuItem: MenuItem;
  open: boolean;
  onClose: () => void;
}

export default function CustomizationModal({ menuItem, open, onClose }: CustomizationModalProps) {
  const { addItem } = useCart();
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [customNote, setCustomNote] = useState('');

  const handleToggleOption = (option: string) => {
    setSelectedOptions((prev) =>
      prev.includes(option) ? prev.filter((o) => o !== option) : [...prev, option]
    );
  };

  const handleAddToCart = () => {
    const customization =
      selectedOptions.length > 0 || customNote
        ? `${selectedOptions.join(', ')}${customNote ? ` - ${customNote}` : ''}`
        : undefined;

    addItem({
      menuItem,
      quantity: BigInt(1),
      customization,
      price: menuItem.price,
    });

    toast.success(`${menuItem.name} added to cart!`);
    setSelectedOptions([]);
    setCustomNote('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{menuItem.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {menuItem.customizationOptions.length > 0 && (
            <div className="space-y-3">
              <Label>Customization Options</Label>
              {menuItem.customizationOptions.map((option) => (
                <div key={option} className="flex items-center space-x-2">
                  <Checkbox
                    id={option}
                    checked={selectedOptions.includes(option)}
                    onCheckedChange={() => handleToggleOption(option)}
                  />
                  <label
                    htmlFor={option}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {option}
                  </label>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="note">Special Instructions (Optional)</Label>
            <Textarea
              id="note"
              placeholder="Any special requests?"
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t">
            <span className="text-sm text-muted-foreground">Price</span>
            <span className="text-xl font-bold text-primary">${menuItem.price.toFixed(2)}</span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleAddToCart}>Add to Cart</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
