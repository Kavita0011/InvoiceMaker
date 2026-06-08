import { Link, useLocation } from "wouter";
import { useTheme } from "./theme-provider";
import {
  Receipt, FileSearch, LayoutDashboard, Moon, Sun, Menu,
  CreditCard, User, ShieldCheck, Settings, LogOut, ChevronDown,
  FileText, Plug,
} from "lucide-react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { Badge } from "./ui/badge";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useAuth, signOut } from "@/lib/auth";

const PLAN_COLOR: Record<string, string> = {
  free: "bg-muted text-muted-foreground",
  pro: "bg-primary/20 text-primary",
  business: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
};

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, navigate] = useLocation();
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, isAdmin } = useAuth();

  const navigation = [
    { name: "Receipt Creator", href: "/", icon: Receipt },
    { name: "Invoice Maker", href: "/invoice", icon: FileText },
    { name: "Parser", href: "/parser", icon: FileSearch },
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Integrations", href: "/integrations", icon: Plug },
  ];

  const accountNavigation = [
    { name: "My Account", href: "/account", icon: User },
    { name: "Settings", href: "/settings", icon: Settings },
    { name: "Pricing", href: "/pricing", icon: CreditCard },
  ];

  const adminNavigation = isAdmin
    ? [{ name: "Admin", href: "/admin", icon: ShieldCheck, badge: "Admin" }]
    : [];

  const handleSignOut = () => {
    signOut();
    navigate("/signin");
  };

  const NavItem = ({ item }: { item: { name: string; href: string; icon: React.ElementType; badge?: string } }) => {
    const isActive = location === item.href;
    return (
      <Link key={item.name} href={item.href}>
        <span
          data-testid={`nav-link-${item.name.toLowerCase().replace(/\s+/g, "-")}`}
          onClick={() => setIsMobileMenuOpen(false)}
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all cursor-pointer",
            isActive
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <item.icon className="h-4 w-4 shrink-0" />
          <span className="flex-1">{item.name}</span>
          {item.badge && (
            <Badge className="text-[10px] px-1.5 py-0 h-4 bg-red-100 text-red-700 border-0 dark:bg-red-950 dark:text-red-400">
              {item.badge}
            </Badge>
          )}
        </span>
      </Link>
    );
  };

  const NavLinks = () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-0.5">
        <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 mb-1">
          Tools
        </p>
        {navigation.map((item) => <NavItem key={item.name} item={item} />)}
      </div>
      <div className="flex flex-col gap-0.5">
        <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 mb-1">
          Account
        </p>
        {accountNavigation.map((item) => <NavItem key={item.name} item={item} />)}
      </div>
      {adminNavigation.length > 0 && (
        <div className="flex flex-col gap-0.5">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60 mb-1">
            System
          </p>
          {adminNavigation.map((item) => <NavItem key={item.name} item={item} />)}
        </div>
      )}
    </div>
  );

  const UserWidget = () => (
    <div className="relative">
      <button
        onClick={() => setShowUserMenu((v) => !v)}
        className="w-full flex items-center gap-2.5 rounded-xl border px-3 py-2.5 hover:bg-muted transition-colors"
        data-testid="user-widget-btn"
      >
        <div className="h-7 w-7 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shrink-0">
          {user?.avatar ?? "?"}
        </div>
        <div className="flex-1 text-left min-w-0">
          <p className="text-xs font-semibold text-foreground truncate">{user?.name}</p>
          <div className="flex items-center gap-1 mt-0.5">
            <Badge className={`text-[9px] px-1.5 py-0 h-3.5 border-0 ${PLAN_COLOR[user?.plan ?? "free"]}`}>
              {(user?.plan ?? "free").charAt(0).toUpperCase() + (user?.plan ?? "free").slice(1)}
            </Badge>
          </div>
        </div>
        <ChevronDown className={cn("h-3.5 w-3.5 text-muted-foreground transition-transform shrink-0", showUserMenu && "rotate-180")} />
      </button>
      {showUserMenu && (
        <div className="absolute bottom-full mb-1 left-0 right-0 rounded-xl border bg-popover shadow-lg overflow-hidden z-50">
          <Link href="/account">
            <span
              onClick={() => setShowUserMenu(false)}
              className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted cursor-pointer transition-colors"
            >
              <User className="w-3.5 h-3.5 text-muted-foreground" /> My Account
            </span>
          </Link>
          <Link href="/settings">
            <span
              onClick={() => setShowUserMenu(false)}
              className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted cursor-pointer transition-colors"
            >
              <Settings className="w-3.5 h-3.5 text-muted-foreground" /> Settings
            </span>
          </Link>
          <div className="border-t my-0.5" />
          <button
            onClick={() => { setShowUserMenu(false); handleSignOut(); }}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            data-testid="btn-signout-widget"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-sidebar md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/">
              <span className="flex items-center gap-2 font-semibold cursor-pointer">
                <div className="h-6 w-6 rounded-md bg-primary flex items-center justify-center">
                  <Receipt className="h-4 w-4 text-primary-foreground" />
                </div>
                <span>ReceiptAI</span>
              </span>
            </Link>
          </div>
          <div className="flex-1 overflow-auto py-2">
            <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
              <NavLinks />
            </nav>
          </div>
          <div className="mt-auto p-4 border-t flex flex-col gap-2">
            {user && <UserWidget />}
            <Button
              variant="outline"
              size="icon"
              className="w-full flex items-center justify-center gap-2"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              data-testid="button-toggle-theme"
            >
              <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span>Toggle Theme</span>
            </Button>
          </div>
        </div>
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:h-[60px] lg:px-6 md:hidden">
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 md:hidden"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col">
              <div className="flex items-center gap-2 font-semibold mb-6">
                <div className="h-6 w-6 rounded-md bg-primary flex items-center justify-center">
                  <Receipt className="h-4 w-4 text-primary-foreground" />
                </div>
                <span>ReceiptAI</span>
              </div>
              <nav className="grid gap-2 text-lg font-medium flex-1">
                <NavLinks />
              </nav>
              {user && (
                <div className="border-t pt-4 mt-4">
                  <button
                    onClick={() => { setIsMobileMenuOpen(false); handleSignOut(); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              )}
            </SheetContent>
          </Sheet>
          <div className="flex-1 flex justify-end gap-2">
            {user && (
              <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">
                {user.avatar}
              </div>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          </div>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
