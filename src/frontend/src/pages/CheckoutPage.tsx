import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCart } from '../context/CartContext';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { usePlaceOrder } from '../hooks/useQueries';
import AddressForm from '../components/AddressForm';
import PaymentMethodSelector from '../components/PaymentMethodSelector';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, ShoppingBag } from 'lucide-react';
import type { DeliveryAddress, PaymentMethod } from '../backend';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { items, getSubtotal, clearCart } = useCart();
  const placeOrderMutation = usePlaceOrder();

  const [step, setStep] = useState<'address' | 'payment' | 'review'>('address');
  const [address, setAddress] = useState<DeliveryAddress | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);

  const subtotal = getSubtotal();
  const deliveryFee = 2.99;
  const tax = subtotal * 0.08;
  const total = subtotal + deliveryFee + tax;

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/' });
    }
  }, [identity, navigate]);

  useEffect(() => {
    if (items.length === 0) {
      navigate({ to: '/' });
    }
  }, [items, navigate]);

  const handlePlaceOrder = async () => {
    if (!address || !paymentMethod) return;

    try {
      const orderId = await placeOrderMutation.mutateAsync({
        items,
        deliveryAddress: address,
        paymentMethod,
      });

      clearCart();
      navigate({ to: `/order/${orderId.toString()}/confirmation` });
    } catch (error) {
      console.error('Failed to place order:', error);
    }
  };

  if (!identity) return null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <h1 className="text-3xl font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Address Step */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>1. Delivery Address</span>
                {step !== 'address' && address && (
                  <Button variant="ghost" size="sm" onClick={() => setStep('address')}>
                    Edit
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {step === 'address' ? (
                <AddressForm
                  onSubmit={(addr) => {
                    setAddress(addr);
                    setStep('payment');
                  }}
                />
              ) : address ? (
                <div className="text-sm text-muted-foreground">
                  <p>{address.street}</p>
                  <p>
                    {address.city}, {address.state} {address.zipCode}
                  </p>
                  <p>{address.country}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          {/* Payment Step */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>2. Payment Method</span>
                {step === 'review' && paymentMethod && (
                  <Button variant="ghost" size="sm" onClick={() => setStep('payment')}>
                    Edit
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {step === 'payment' || step === 'review' ? (
                step === 'payment' ? (
                  <PaymentMethodSelector
                    onSubmit={(method) => {
                      setPaymentMethod(method);
                      setStep('review');
                    }}
                  />
                ) : paymentMethod ? (
                  <div className="text-sm text-muted-foreground">
                    {paymentMethod.__kind__ === 'creditCard' && <p>Credit Card ending in ****</p>}
                    {paymentMethod.__kind__ === 'paypal' && <p>PayPal ({paymentMethod.paypal.email})</p>}
                    {paymentMethod.__kind__ === 'cashOnDelivery' && <p>Cash on Delivery</p>}
                  </div>
                ) : null
              ) : (
                <p className="text-sm text-muted-foreground">Complete address first</p>
              )}
            </CardContent>
          </Card>

          {/* Review Step */}
          {step === 'review' && (
            <Card>
              <CardHeader>
                <CardTitle>3. Review Order</CardTitle>
              </CardHeader>
              <CardContent>
                {placeOrderMutation.isError && (
                  <Alert variant="destructive" className="mb-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>Failed to place order. Please try again.</AlertDescription>
                  </Alert>
                )}
                <Button
                  onClick={handlePlaceOrder}
                  disabled={placeOrderMutation.isPending}
                  className="w-full"
                  size="lg"
                >
                  {placeOrderMutation.isPending ? 'Placing Order...' : `Place Order - $${total.toFixed(2)}`}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Order Summary */}
        <div>
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span>
                      {item.quantity}x {item.menuItem.name}
                    </span>
                    <span>${(item.price * Number(item.quantity)).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>${deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
