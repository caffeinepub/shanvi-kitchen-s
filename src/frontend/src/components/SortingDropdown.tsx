import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type SortOption = 'popularity' | 'rating' | 'deliveryTime' | 'cost';

interface SortingDropdownProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

export default function SortingDropdown({ value, onChange }: SortingDropdownProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Sort by" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="popularity">Popularity</SelectItem>
        <SelectItem value="rating">Rating</SelectItem>
        <SelectItem value="deliveryTime">Delivery Time</SelectItem>
        <SelectItem value="cost">Cost</SelectItem>
      </SelectContent>
    </Select>
  );
}
