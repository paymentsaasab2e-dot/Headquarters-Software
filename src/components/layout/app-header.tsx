"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bell, HelpCircle, Menu, Search, Shield, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { AppSidebar } from "./app-sidebar";
import {
  CONTROL_ROOM_SEARCH_ITEMS,
  QUICK_HELP_LINKS,
} from "@/lib/control-room-navigation";

type ShellNotification = {
  id: string;
  title: string;
  description: string;
  href: string;
  category: string;
  read: boolean;
};

const INITIAL_NOTIFICATIONS: ShellNotification[] = [
  {
    id: "note-1",
    title: "3 subscriptions are past due",
    description: "Collections risk increased for Growth and Enterprise tenants.",
    href: "/billing/subscriptions?status=past_due",
    category: "Billing",
    read: false,
  },
  {
    id: "note-2",
    title: "Support queue needs triage",
    description: "Five open tickets have been untouched for more than 12 hours.",
    href: "/support/tickets?status=open",
    category: "Support",
    read: false,
  },
  {
    id: "note-3",
    title: "Audit log export completed",
    description: "Yesterday's platform activity export is ready for review.",
    href: "/platform/audit-logs",
    category: "Audit",
    read: true,
  },
];

export function AppHeader() {
  const router = useRouter();
  const pathname = usePathname();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [notifications, setNotifications] =
    useState<ShellNotification[]>(INITIAL_NOTIFICATIONS);

  const [profileName, setProfileName] = useState("Ariana D'Souza");
  const [profileEmail, setProfileEmail] = useState("ariana@saasa.app");
  const [profileRole, setProfileRole] = useState("Platform Super Admin");
  const [profileTimezone, setProfileTimezone] = useState("Asia/Calcutta");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsSearchOpen(true);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setSearchValue("");
  }, [pathname]);

  const unreadCount = notifications.filter((note) => !note.read).length;

  const filteredSearchItems = useMemo(() => {
    const query = searchValue.trim().toLowerCase();

    if (!query) {
      return CONTROL_ROOM_SEARCH_ITEMS;
    }

    return CONTROL_ROOM_SEARCH_ITEMS.filter((item) => {
      const haystack = [
        item.title,
        item.description,
        item.group,
        ...(item.keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [searchValue]);

  const groupedSearchItems = useMemo(() => {
    return filteredSearchItems.reduce<Record<string, typeof filteredSearchItems>>(
      (groups, item) => {
        if (!groups[item.group]) {
          groups[item.group] = [];
        }
        groups[item.group].push(item);
        return groups;
      },
      {}
    );
  }, [filteredSearchItems]);

  const openRoute = (href: string) => {
    router.push(href);
    setIsSearchOpen(false);
    setIsHelpOpen(false);
    setIsNotificationsOpen(false);
  };

  const markAllNotificationsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, read: true }))
    );
    toast.success("All notifications marked as read.");
  };

  const openNotification = (notification: ShellNotification) => {
    setNotifications((current) =>
      current.map((item) =>
        item.id === notification.id ? { ...item, read: true } : item
      )
    );
    openRoute(notification.href);
  };

  const saveProfile = () => {
    toast.success("Profile updated", {
      description: "Your control room identity preferences were saved locally.",
    });
    setIsProfileOpen(false);
  };

  const handleLogout = () => {
    setSearchValue("");
    setIsLogoutOpen(false);
    setIsHelpOpen(false);
    setIsNotificationsOpen(false);
    toast.success("Session closed", {
      description: "Local control room session preferences have been cleared.",
    });
    router.push("/dashboard");
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-6 shadow-sm">
        <div className="flex items-center gap-4 lg:hidden">
          <Sheet>
            <SheetTrigger className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-input bg-background transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 border-r p-0 text-foreground">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <AppSidebar className="block border-none" />
            </SheetContent>
          </Sheet>
        </div>

        <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
          <Button
            variant="outline"
            className="ml-auto h-10 flex-1 justify-between rounded-full bg-muted/30 px-4 text-muted-foreground sm:max-w-[300px] md:max-w-[220px] lg:max-w-[380px]"
            onClick={() => setIsSearchOpen(true)}
          >
            <span className="flex items-center gap-2 overflow-hidden">
              <Search className="h-4 w-4 shrink-0" />
              <span className="truncate text-left">
                Search routes, settings, modules, and control flows...
              </span>
            </span>
            <span className="hidden rounded-md border bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground lg:inline-flex">
              Ctrl K
            </span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={() => setIsHelpOpen(true)}
          >
            <HelpCircle className="h-5 w-5 text-muted-foreground" />
            <span className="sr-only">Help</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-full"
            onClick={() => setIsNotificationsOpen(true)}
          >
            <Bell className="h-5 w-5 text-muted-foreground" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
                {unreadCount}
              </span>
            )}
            <span className="sr-only">Open notifications</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger className="ml-2 inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <Avatar className="h-8 w-8 ring-2 ring-transparent transition-all hover:opacity-80 hover:ring-primary/20">
                <AvatarImage src="https://github.com/shadcn.png" alt="@admin" />
                <AvatarFallback>AD</AvatarFallback>
              </Avatar>
              <span className="sr-only">Toggle user menu</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="space-y-1">
                <div className="font-medium">{profileName}</div>
                <div className="text-xs font-normal text-muted-foreground">
                  {profileRole}
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setIsProfileOpen(true)}>
                Profile
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push("/platform/settings?tab=general")}
              >
                Platform Settings
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => router.push("/platform/settings?tab=security")}
              >
                Security Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setIsLogoutOpen(true)}>
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <Dialog open={isSearchOpen} onOpenChange={setIsSearchOpen}>
        <DialogContent className="overflow-hidden p-0 sm:max-w-3xl">
          <DialogHeader className="border-b px-6 py-4">
            <DialogTitle>Global Search</DialogTitle>
            <DialogDescription>
              Navigate quickly across the control room using platform-aware search.
            </DialogDescription>
          </DialogHeader>

          <div className="border-b px-6 py-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                autoFocus
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Search routes, analytics, support, settings..."
                className="pl-9"
              />
            </div>
          </div>

          <ScrollArea className="max-h-[60vh] px-6 py-4">
            {filteredSearchItems.length > 0 ? (
              <div className="space-y-6">
                {Object.entries(groupedSearchItems).map(([group, items]) => (
                  <div key={group} className="space-y-3">
                    <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {group}
                    </div>
                    <div className="space-y-2">
                      {items.map((item) => (
                        <button
                          key={item.href}
                          type="button"
                          onClick={() => openRoute(item.href)}
                          className="flex w-full items-start gap-3 rounded-xl border bg-card px-4 py-3 text-left transition-colors hover:bg-muted/50"
                        >
                          <div className="rounded-lg bg-primary/10 p-2 text-primary">
                            <item.icon className="h-4 w-4" />
                          </div>
                          <div className="space-y-1">
                            <div className="font-medium text-foreground">{item.title}</div>
                            <div className="text-sm text-muted-foreground">
                              {item.description}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {item.href}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed bg-muted/20 p-8 text-center">
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                  <Search className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="font-medium">No matches found</div>
                <div className="mt-1 text-sm text-muted-foreground">
                  Try searching by module, route name, billing status, or support area.
                </div>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => setSearchValue("")}
                >
                  Clear Search
                </Button>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <Sheet open={isHelpOpen} onOpenChange={setIsHelpOpen}>
        <SheetContent className="w-full p-0 sm:max-w-lg">
          <div className="flex h-full flex-col">
            <div className="border-b px-6 py-5">
              <SheetTitle className="text-left text-lg">Control Room Help</SheetTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Quick operational shortcuts and guidance for platform operators.
              </p>
            </div>

            <ScrollArea className="flex-1 px-6 py-5">
              <div className="space-y-6">
                <div className="rounded-xl border bg-muted/20 p-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-lg bg-primary/10 p-2 text-primary">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <div className="space-y-1">
                      <div className="font-medium">How to use the shell</div>
                      <div className="text-sm text-muted-foreground">
                        Use global search with Ctrl K, open notifications for active platform work, and jump into settings for security and delivery controls.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-semibold">Quick links</div>
                  {QUICK_HELP_LINKS.map((item) => (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => openRoute(item.href)}
                      className="flex w-full items-start justify-between rounded-xl border px-4 py-3 text-left transition-colors hover:bg-muted/50"
                    >
                      <div className="space-y-1">
                        <div className="font-medium">{item.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {item.description}
                        </div>
                      </div>
                      <Shield className="mt-1 h-4 w-4 text-muted-foreground" />
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="text-sm font-semibold">Keyboard shortcuts</div>
                  <div className="rounded-xl border">
                    <div className="flex items-center justify-between border-b px-4 py-3 text-sm">
                      <span>Open global search</span>
                      <Badge variant="outline">Ctrl K</Badge>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3 text-sm">
                      <span>Jump back to dashboard</span>
                      <Badge variant="outline">Use search</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollArea>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={isNotificationsOpen} onOpenChange={setIsNotificationsOpen}>
        <SheetContent className="w-full p-0 sm:max-w-lg">
          <div className="flex h-full flex-col">
            <div className="border-b px-6 py-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <SheetTitle className="text-left text-lg">
                    Notifications
                  </SheetTitle>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Track platform events, escalations, and operational reminders.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
                  Mark all read
                </Button>
              </div>
            </div>

            <ScrollArea className="flex-1 px-6 py-5">
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => openNotification(notification)}
                    className="flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors hover:bg-muted/50"
                  >
                    <div
                      className={`mt-1 h-2.5 w-2.5 rounded-full ${
                        notification.read ? "bg-muted-foreground/30" : "bg-primary"
                      }`}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-3">
                        <div className="font-medium">{notification.title}</div>
                        <Badge variant="outline">{notification.category}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {notification.description}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={isProfileOpen} onOpenChange={setIsProfileOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>My Profile</DialogTitle>
            <DialogDescription>
              Maintain your control room identity and routing preferences.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Display name</label>
              <Input
                value={profileName}
                onChange={(event) => setProfileName(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Role label</label>
              <Input
                value={profileRole}
                onChange={(event) => setProfileRole(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input
                value={profileEmail}
                onChange={(event) => setProfileEmail(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Timezone</label>
              <Input
                value={profileTimezone}
                onChange={(event) => setProfileTimezone(event.target.value)}
              />
            </div>
          </div>

          <div className="rounded-xl border bg-muted/20 p-4 text-sm text-muted-foreground">
            This build stores profile changes locally so the header experience feels complete before backend identity wiring is added.
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => router.push("/platform/settings?tab=general")}
            >
              Open Settings
            </Button>
            <Button onClick={saveProfile}>Save Profile</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isLogoutOpen} onOpenChange={setIsLogoutOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Logout</DialogTitle>
            <DialogDescription>
              End the current frontend session and return to the dashboard shell.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsLogoutOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleLogout}>
              Logout
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
