import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetOrderSummary } from '../hooks/useQueries';
import OrderStatusIndicator from '../components/OrderStatusIndicator';
import DeliveryCountdown from '../components/DeliveryCountdown';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export default function OrderTrackingPage() {
  const { orderId } = useParams({ strict: false }) as { orderId: string };
  const navigate = useNavigate();
  const { data: orderSummary, isLoading, error } = useGetOrderSummary(BigInt(orderId));

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Skeleton className="h-64 w-full rounded-xl mb-6" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !orderSummary) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Order not found or failed to load.</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/orders' })} className="mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Orders
      </Button>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Order #{orderId}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <OrderStatusIndicator status={orderSummary.status} />

            {orderSummary.status !== 'delivered' && (
              <DeliveryCountdown estimatedMinutes={Number(orderSummary.estimatedDeliveryTime)} />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {orderSummary.items.map((item, index) => (
                <div key={index} className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-medium">{item.menuItem.name}</p>
                    <p className="text-sm text-muted-foreground">Quantity: {item.quantity.toString()}</p>
                    {item.customization && (
                      <p className="text-sm text-muted-foreground">Note: {item.customization}</p>
                    )}
                  </div>
                  <p className="font-medium">${(item.price * Number(item.quantity)).toFixed(2)}</p>
                </div>
              ))}
            </div>

            <Separator className="my-4" />

            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>${orderSummary.totalAmount.toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
