import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../hooks/useQueries';
import LoginButton from './LoginButton';
import { Button } from '@/components/ui/button';
import { UtensilsCrossed, User, History } from 'lucide-react';

export default function Header() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: profile } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <button
            onClick={() => navigate({ to: '/' })}
            className="flex items-center gap-2 font-bold text-xl hover:opacity-80 transition-opacity"
          >
            <UtensilsCrossed className="h-6 w-6 text-primary" />
            <span className="bg-gradient-to-r from-primary to-destructive bg-clip-text text-transparent">
              Shanvi Kitchen's
            </span>
          </button>

          <nav className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate({ to: '/restaurants' })}>
              Restaurants
            </Button>

            {isAuthenticated && (
              <>
                <Button variant="ghost" onClick={() => navigate({ to: '/orders' })}>
                  <History className="h-4 w-4 mr-2" />
                  Orders
                </Button>
                <Button variant="ghost" onClick={() => navigate({ to: '/profile' })}>
                  <User className="h-4 w-4 mr-2" />
                  {profile?.name || 'Profile'}
                </Button>
              </>
            )}

            <LoginButton />
          </nav>
        </div>
      </div>
    </header>
  );
}
