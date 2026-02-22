import { Check } from 'lucide-react';
import { OrderStatus } from '../backend';

interface OrderStatusIndicatorProps {
  status: OrderStatus;
}

const statusSteps = [
  { key: 'placed' as OrderStatus, label: 'Order Placed' },
  { key: 'preparing' as OrderStatus, label: 'Preparing' },
  { key: 'outForDelivery' as OrderStatus, label: 'Out for Delivery' },
  { key: 'delivered' as OrderStatus, label: 'Delivered' },
];

export default function OrderStatusIndicator({ status }: OrderStatusIndicatorProps) {
  const currentIndex = statusSteps.findIndex((step) => step.key === status);

  return (
    <div className="relative">
      <div className="flex items-center justify-between">
        {statusSteps.map((step, index) => {
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={step.key} className="flex flex-col items-center flex-1">
              <div className="relative flex items-center w-full">
                {index > 0 && (
                  <div
                    className={`flex-1 h-1 ${
                      index <= currentIndex ? 'bg-primary' : 'bg-muted'
                    }`}
                  />
                )}
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                    isCompleted
                      ? 'bg-primary border-primary text-primary-foreground'
                      : 'bg-background border-muted'
                  } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}
                >
                  {isCompleted ? <Check className="h-5 w-5" /> : <span>{index + 1}</span>}
                </div>
                {index < statusSteps.length - 1 && (
                  <div
                    className={`flex-1 h-1 ${
                      index < currentIndex ? 'bg-primary' : 'bg-muted'
                    }`}
                  />
                )}
              </div>
              <p
                className={`text-xs mt-2 text-center ${
                  isCurrent ? 'font-semibold text-foreground' : 'text-muted-foreground'
                }`}
              >
                {step.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
