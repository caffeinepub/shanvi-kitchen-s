import { useCart } from '../context/CartContext';
import { Button } from '@/components/ui/button';
import { Minus, Plus, Trash2 } from 'lucide-react';
import type { OrderedItem } from '../backend';

interface CartItemProps {
  item: OrderedItem;
  index: number;
}

export default function CartItem({ item, index }: CartItemProps) {
  const { updateQuantity, removeItem } = useCart();

  const handleIncrement = () => {
    updateQuantity(index, Number(item.quantity) + 1);
  };

  const handleDecrement = () => {
    if (Number(item.quantity) > 1) {
      updateQuantity(index, Number(item.quantity) - 1);
    }
  };

  return (
    <div className="flex gap-3 p-3 border rounded-lg">
      <div className="flex-1 space-y-1">
        <h4 className="font-medium">{item.menuItem.name}</h4>
        {item.customization && (
          <p className="text-xs text-muted-foreground">{item.customization}</p>
        )}
        <p className="text-sm font-semibold text-primary">
          ${(item.price * Number(item.quantity)).toFixed(2)}
        </p>
      </div>

      <div className="flex flex-col items-end justify-between">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => removeItem(index)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={handleDecrement}
          >
            <Minus className="h-3 w-3" />
          </Button>
          <span className="w-8 text-center font-medium">{item.quantity.toString()}</span>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={handleIncrement}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}
