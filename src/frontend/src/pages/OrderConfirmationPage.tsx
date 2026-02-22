import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetOrderSummary } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function OrderConfirmationPage() {
  const { orderId } = useParams({ strict: false }) as { orderId: string };
  const navigate = useNavigate();
  const { data: orderSummary, isLoading } = useGetOrderSummary(BigInt(orderId));

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Card className="text-center">
        <CardHeader className="space-y-4">
          <div className="flex justify-center">
            <img
              src="/assets/generated/order-success.dim_400x400.png"
              alt="Order Success"
              className="w-48 h-48 object-contain"
            />
          </div>
          <div className="space-y-2">
            <div className="flex justify-center">
              <CheckCircle2 className="h-16 w-16 text-primary" />
            </div>
            <CardTitle className="text-3xl">Order Placed Successfully!</CardTitle>
            <p className="text-muted-foreground">Order ID: #{orderId}</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {orderSummary && (
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between">
                <span className="font-medium">Total Amount:</span>
                <span className="font-bold">${orderSummary.totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Estimated Delivery:</span>
                <span className="font-bold">{orderSummary.estimatedDeliveryTime} minutes</span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <Button
              onClick={() => navigate({ to: `/order/${orderId}/track` })}
              className="w-full"
              size="lg"
            >
              Track Your Order
            </Button>
            <Button onClick={() => navigate({ to: '/' })} variant="outline" className="w-full">
              Back to Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
