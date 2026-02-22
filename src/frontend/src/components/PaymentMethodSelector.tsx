import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card } from '@/components/ui/card';
import { CreditCard, Wallet, Banknote } from 'lucide-react';
import type { PaymentMethod } from '../backend';

interface PaymentMethodSelectorProps {
  onSubmit: (method: PaymentMethod) => void;
}

export default function PaymentMethodSelector({ onSubmit }: PaymentMethodSelectorProps) {
  const [selectedMethod, setSelectedMethod] = useState<'creditCard' | 'paypal' | 'cashOnDelivery'>('cashOnDelivery');
  const [cardNumber, setCardNumber] = useState('');
  const [expiration, setExpiration] = useState('');
  const [cvv, setCvv] = useState('');
  const [paypalEmail, setPaypalEmail] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let paymentMethod: PaymentMethod;

    if (selectedMethod === 'creditCard') {
      if (!cardNumber || !expiration || !cvv) {
        alert('Please fill in all card details');
        return;
      }
      paymentMethod = {
        __kind__: 'creditCard',
        creditCard: { cardNumber, expiration, cvv },
      };
    } else if (selectedMethod === 'paypal') {
      if (!paypalEmail) {
        alert('Please enter your PayPal email');
        return;
      }
      paymentMethod = {
        __kind__: 'paypal',
        paypal: { email: paypalEmail },
      };
    } else {
      paymentMethod = {
        __kind__: 'cashOnDelivery',
        cashOnDelivery: null,
      };
    }

    onSubmit(paymentMethod);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <RadioGroup value={selectedMethod} onValueChange={(v: any) => setSelectedMethod(v)}>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <RadioGroupItem value="cashOnDelivery" id="cod" />
            <label htmlFor="cod" className="flex items-center gap-2 flex-1 cursor-pointer">
              <Banknote className="h-5 w-5" />
              <span className="font-medium">Cash on Delivery</span>
            </label>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <RadioGroupItem value="creditCard" id="card" />
            <label htmlFor="card" className="flex items-center gap-2 flex-1 cursor-pointer">
              <CreditCard className="h-5 w-5" />
              <span className="font-medium">Credit Card</span>
            </label>
          </div>
          {selectedMethod === 'creditCard' && (
            <div className="ml-8 space-y-3">
              <div>
                <Label htmlFor="cardNumber">Card Number</Label>
                <Input
                  id="cardNumber"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="expiration">Expiration</Label>
                  <Input
                    id="expiration"
                    placeholder="MM/YY"
                    value={expiration}
                    onChange={(e) => setExpiration(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="cvv">CVV</Label>
                  <Input
                    id="cvv"
                    placeholder="123"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          )}
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <RadioGroupItem value="paypal" id="paypal" />
            <label htmlFor="paypal" className="flex items-center gap-2 flex-1 cursor-pointer">
              <Wallet className="h-5 w-5" />
              <span className="font-medium">PayPal</span>
            </label>
          </div>
          {selectedMethod === 'paypal' && (
            <div className="ml-8">
              <Label htmlFor="paypalEmail">PayPal Email</Label>
              <Input
                id="paypalEmail"
                type="email"
                placeholder="your@email.com"
                value={paypalEmail}
                onChange={(e) => setPaypalEmail(e.target.value)}
                required
              />
            </div>
          )}
        </Card>
      </RadioGroup>

      <Button type="submit" className="w-full">
        Continue to Review
      </Button>
    </form>
  );
}
