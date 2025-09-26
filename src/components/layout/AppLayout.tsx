'use client';

import * as React from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
  SidebarFooter,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  FileText,
  ShieldCheck,
  Library,
  Settings,
  UserCircle,
  LogOut,
  ChevronDown,
  PlusCircle,
  Bell,
  Search,
  LogIn,
  Bot,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { getPlaceholderImage } from '@/lib/placeholder-images';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import { NewDocumentDialog } from '../documents/NewDocumentDialog';

const navItems = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/documents', label: 'Documents', icon: FileText, badge: '3' },
  { href: '/analysis', label: 'Analysis', icon: Bot },
  { href: '/compliance', label: 'Compliance', icon: ShieldCheck },
  { href: '/knowledge-base', label: 'Knowledge Base', icon: Library },
];

export function AppLayout({ children, user }: { children: React.ReactNode, user: User | null }) {
  const pathname = usePathname();
  const [isNewDocModalOpen, setIsNewDocModalOpen] = React.useState(false);
  
  if (pathname === '/login' || pathname === '/signup') {
    return <main className="flex-1 p-4 sm:p-6">{children}</main>;
  }

  if (!user && pathname !== '/login' && pathname !== '/signup') {
      // In a real app, you'd probably want a redirect here
      // For now, we'll just show a simple message or a login button.
      return (
        <div className="flex flex-col items-center justify-center h-screen">
          <p>Please log in to access the application.</p>
          <Button asChild className="mt-4">
            <Link href="/login">Login</Link>
          </Button>
        </div>
      );
  }


  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-3 p-2">
             <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                <FileText className="h-6 w-6 text-primary-foreground" />
            </div>
            <div className="text-lg font-semibold tracking-tighter">SMARTDOC-KMRL</div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href}>
                  <SidebarMenuButton
                    isActive={pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                    {item.badge && <Badge className="ml-auto">{item.badge}</Badge>}
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <Link href="/settings">
                <SidebarMenuButton isActive={pathname.startsWith('/settings')} tooltip="Settings">
                  <Settings />
                  <span>Settings</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          </SidebarMenu>
          <Separator className="my-2" />
          <UserDropdown user={user} />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6">
            <div className="flex items-center gap-2">
                <SidebarTrigger className="md:hidden" />
                <h1 className="text-xl font-semibold hidden md:block">
                    {navItems.find(item => pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href)))?.label || 'SMARTDOC'}
                </h1>
            </div>
            <div className="flex items-center gap-4">
                <div className="relative hidden md:block">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search documents..." className="pl-8 w-[200px] lg:w-[300px]" />
                </div>
                <Button variant="outline" size="icon">
                    <Bell className="h-4 w-4" />
                    <span className="sr-only">Notifications</span>
                </Button>
                <Button onClick={() => setIsNewDocModalOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Document
                </Button>
            </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
        <NewDocumentDialog open={isNewDocModalOpen} onOpenChange={setIsNewDocModalOpen} />
      </SidebarInset>
    </SidebarProvider>
  );
}

function UserDropdown({ user }: { user: User | null }) {
  const { state } = useSidebar();
  const router = useRouter();
  const supabase = createClient();
  const avatar = getPlaceholderImage('user-avatar');
  
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };
  
  const userName = user?.user_metadata?.full_name || "User";
  const userEmail = user?.email || "user@example.com";
  const userAvatarUrl = user?.user_metadata?.avatar_url;
  const fallback = userName ? userName.slice(0, 2).toUpperCase() : 'AD';

  return (
    <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="ghost" className={cn("w-full justify-start text-left p-2 h-auto", state === 'collapsed' && "justify-center aspect-square p-0")}>
                 <div className="flex items-center gap-3 w-full">
                    <Avatar className="h-8 w-8">
                        <AvatarImage src={userAvatarUrl || avatar?.imageUrl} data-ai-hint={avatar?.imageHint} />
                        <AvatarFallback>{fallback}</AvatarFallback>
                    </Avatar>
                    <div className={cn("flex-1 overflow-hidden", state === 'collapsed' && 'hidden')}>
                        <p className="font-semibold text-sm truncate">{userName}</p>
                        <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
                    </div>
                    <ChevronDown className={cn("h-4 w-4 text-muted-foreground ml-auto", state === 'collapsed' && 'hidden')} />
                </div>
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56 mb-2" side="top" align="start">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
                <Link href="/settings">
                    <UserCircle className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
                <Link href="/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
             {user ? (
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Logout</span>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem asChild>
                <Link href="/login">
                  <LogIn className="mr-2 h-4 w-4" />
                  <span>Login</span>
                </Link>
              </DropdownMenuItem>
            )}
        </DropdownMenuContent>
    </DropdownMenu>
  )
}
