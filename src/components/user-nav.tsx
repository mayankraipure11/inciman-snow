'use client';

import { useUser } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { User as UserIcon } from 'lucide-react';

export function UserNav() {
  const { user } = useUser();
  const avatar = PlaceHolderImages.find(p => p.id === 'user-avatar');

  if (!user) {
    return null;
  }

  // For anonymous users, provide a generic display.
  const isAnonymous = user.isAnonymous;
  const userInitial = isAnonymous ? <UserIcon className="h-4 w-4" /> : user.displayName ? user.displayName.charAt(0).toUpperCase() : <UserIcon className="h-4 w-4" />;
  const userImage = !isAnonymous ? user.photoURL || avatar?.imageUrl : avatar?.imageUrl;
  const displayName = isAnonymous ? 'Guest User' : user.displayName || 'User';
  const email = isAnonymous ? `uid: ${user.uid}` : user.email;


  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            {userImage && <AvatarImage src={userImage} alt={displayName} />}
            <AvatarFallback>{userInitial}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{displayName}</p>
            <p className="text-xs leading-none text-muted-foreground">{email}</p>
          </div>
        </DropdownMenuLabel>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
