import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface DeliveryCountdownProps {
  estimatedMinutes: number;
}

export default function DeliveryCountdown({ estimatedMinutes }: DeliveryCountdownProps) {
  const [timeRemaining, setTimeRemaining] = useState(estimatedMinutes * 60);

  useEffect(() => {
    setTimeRemaining(estimatedMinutes * 60);
  }, [estimatedMinutes]);

  useEffect(() => {
    if (timeRemaining <= 0) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [timeRemaining]);

  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;

  return (
    <div className="flex items-center justify-center gap-3 p-6 bg-primary/10 rounded-lg">
      <Clock className="h-8 w-8 text-primary" />
      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-1">Estimated Delivery Time</p>
        <p className="text-3xl font-bold text-primary">
          {minutes}:{seconds.toString().padStart(2, '0')}
        </p>
        <p className="text-sm text-muted-foreground mt-1">minutes remaining</p>
      </div>
    </div>
  );
}
