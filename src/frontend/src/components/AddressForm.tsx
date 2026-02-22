import { useState } from 'react';
import { useGetUserAddresses, useSaveDeliveryAddress } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';
import type { DeliveryAddress } from '../backend';

interface AddressFormProps {
  onSubmit: (address: DeliveryAddress) => void;
}

export default function AddressForm({ onSubmit }: AddressFormProps) {
  const { data: savedAddresses } = useGetUserAddresses();
  const saveAddressMutation = useSaveDeliveryAddress();

  const [mode, setMode] = useState<'select' | 'new'>(
    savedAddresses && savedAddresses.length > 0 ? 'select' : 'new'
  );
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [newAddress, setNewAddress] = useState<DeliveryAddress>({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
  });
  const [saveAddress, setSaveAddress] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const addressToUse = mode === 'select' && savedAddresses ? savedAddresses[selectedIndex] : newAddress;

    if (!addressToUse.street || !addressToUse.city || !addressToUse.state || !addressToUse.zipCode || !addressToUse.country) {
      toast.error('Please fill in all address fields');
      return;
    }

    if (mode === 'new' && saveAddress) {
      try {
        await saveAddressMutation.mutateAsync(addressToUse);
        toast.success('Address saved successfully');
      } catch (error) {
        console.error('Failed to save address:', error);
      }
    }

    onSubmit(addressToUse);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {savedAddresses && savedAddresses.length > 0 && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <Button
              type="button"
              variant={mode === 'select' ? 'default' : 'outline'}
              onClick={() => setMode('select')}
              className="flex-1"
            >
              Saved Addresses
            </Button>
            <Button
              type="button"
              variant={mode === 'new' ? 'default' : 'outline'}
              onClick={() => setMode('new')}
              className="flex-1"
            >
              New Address
            </Button>
          </div>

          {mode === 'select' && (
            <RadioGroup value={selectedIndex.toString()} onValueChange={(v) => setSelectedIndex(parseInt(v))}>
              {savedAddresses.map((address, index) => (
                <Card key={index} className="p-3">
                  <div className="flex items-start gap-2">
                    <RadioGroupItem value={index.toString()} id={`address-${index}`} />
                    <label htmlFor={`address-${index}`} className="flex-1 cursor-pointer text-sm">
                      <p className="font-medium">{address.street}</p>
                      <p className="text-muted-foreground">
                        {address.city}, {address.state} {address.zipCode}
                      </p>
                      <p className="text-muted-foreground">{address.country}</p>
                    </label>
                  </div>
                </Card>
              ))}
            </RadioGroup>
          )}
        </div>
      )}

      {mode === 'new' && (
        <div className="space-y-3">
          <div>
            <Label htmlFor="street">Street Address</Label>
            <Input
              id="street"
              value={newAddress.street}
              onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={newAddress.city}
                onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="state">State</Label>
              <Input
                id="state"
                value={newAddress.state}
                onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="zipCode">ZIP Code</Label>
              <Input
                id="zipCode"
                value={newAddress.zipCode}
                onChange={(e) => setNewAddress({ ...newAddress, zipCode: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="country">Country</Label>
              <Input
                id="country"
                value={newAddress.country}
                onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="saveAddress"
              checked={saveAddress}
              onChange={(e) => setSaveAddress(e.target.checked)}
              className="rounded"
            />
            <Label htmlFor="saveAddress" className="cursor-pointer">
              Save this address for future orders
            </Label>
          </div>
        </div>
      )}

      <Button type="submit" className="w-full">
        Continue to Payment
      </Button>
    </form>
  );
}
