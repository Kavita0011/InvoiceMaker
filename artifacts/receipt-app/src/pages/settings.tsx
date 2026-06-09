import { useState } from "react";
import { useLocation } from "wouter";
import { User, Bell, Shield, Palette, LogOut, Save, Trash2, KeyRound } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth, signOut } from "@/lib/auth";
import { useSeo, SEO_PAGES } from "@/lib/seo";

const PLAN_LABEL: Record<string, string> = { free: "Free", pro: "Pro", business: "Business" };
const PLAN_COLOR: Record<string, string> = {
  free: "bg-muted text-muted-foreground",
  pro: "bg-primary text-primary-foreground",
  business: "bg-amber-500 text-white",
};

export default function Settings() {
  useSeo(SEO_PAGES.settings);
  const { user } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const [name, setName] = useState(user?.name ?? "");
  const [email] = useState(user?.email ?? "");

  const [notifications, setNotifications] = useState({
    receipts: true,
    billing: true,
    tips: false,
    weekly: true,
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSaveProfile = () => {
    toast({ title: "Profile updated", description: "Your display name has been saved." });
  };

  const handleChangePassword = () => {
    toast({ title: "Password reset", description: "A reset link would be sent to your email in production." });
  };

  const handleSignOut = () => {
    signOut();
    navigate("/signin");
  };

  const handleDeleteAccount = () => {
    toast({ title: "Account deletion requested", description: "Your data would be erased within 30 days in production.", variant: "destructive" });
    setShowDeleteConfirm(false);
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground text-sm">Manage your profile, notifications, and account security.</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-muted-foreground" />
            <CardTitle className="text-base">Profile</CardTitle>
          </div>
          <CardDescription>Update your display name and view account details.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg shrink-0">
              {user?.avatar ?? "?"}
            </div>
            <div className="flex flex-col gap-0.5">
              <p className="font-semibold text-foreground">{user?.name}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={`text-[10px] px-2 py-0 h-4 ${PLAN_COLOR[user?.plan ?? "free"]}`}>
                  {PLAN_LABEL[user?.plan ?? "free"]}
                </Badge>
                {user?.role === "admin" && (
                  <Badge className="text-[10px] px-2 py-0 h-4 bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400 border-0">
                    Admin
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="display-name">Display Name</Label>
            <Input
              id="display-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              data-testid="input-display-name"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email-field">Email</Label>
            <Input id="email-field" value={email} disabled className="opacity-60 cursor-not-allowed" />
            <p className="text-xs text-muted-foreground">Email address is fixed and cannot be changed.</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" className="gap-1.5" onClick={handleSaveProfile} data-testid="btn-save-profile">
              <Save className="w-3.5 h-3.5" /> Save Profile
            </Button>
            <Button size="sm" variant="outline" className="gap-1.5" onClick={() => navigate("/pricing")} data-testid="btn-upgrade-plan">
              Upgrade Plan
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-muted-foreground" />
            <CardTitle className="text-base">Notifications</CardTitle>
          </div>
          <CardDescription>Choose what you'd like to be notified about.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {[
            { key: "receipts", label: "Receipt activity", desc: "When receipts are generated or parsed" },
            { key: "billing", label: "Billing & payments", desc: "Upcoming charges and invoices" },
            { key: "weekly", label: "Weekly summary", desc: "Your weekly expense report" },
            { key: "tips", label: "Tips & updates", desc: "Product tips and new features" },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
              <Switch
                checked={notifications[key as keyof typeof notifications]}
                onCheckedChange={(v) => {
                  setNotifications((n) => ({ ...n, [key]: v }));
                  toast({ title: `${label} notifications ${v ? "enabled" : "disabled"}` });
                }}
                data-testid={`switch-notif-${key}`}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-muted-foreground" />
            <CardTitle className="text-base">Appearance</CardTitle>
          </div>
          <CardDescription>Customise how ReceiptAI looks for you.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Use the <strong>Toggle Theme</strong> button in the sidebar to switch between light and dark mode.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-muted-foreground" />
            <CardTitle className="text-base">Security</CardTitle>
          </div>
          <CardDescription>Manage your password and session.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Button variant="outline" size="sm" className="w-full gap-2 justify-start" onClick={handleChangePassword} data-testid="btn-change-password">
            <KeyRound className="w-4 h-4" /> Change Password
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="w-full gap-2 justify-start text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
            onClick={handleSignOut}
            data-testid="btn-signout"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </Button>
        </CardContent>
      </Card>

      <Card className="border-red-200 dark:border-red-900">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-red-500" />
            <CardTitle className="text-base text-red-600 dark:text-red-400">Danger Zone</CardTitle>
          </div>
          <CardDescription>Irreversible actions. Please be careful.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {!showDeleteConfirm ? (
            <Button
              variant="outline"
              size="sm"
              className="gap-2 text-red-600 border-red-200 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
              onClick={() => setShowDeleteConfirm(true)}
              data-testid="btn-delete-account"
            >
              <Trash2 className="w-4 h-4" /> Delete My Account
            </Button>
          ) : (
            <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/30 p-4 flex flex-col gap-3">
              <p className="text-sm font-medium text-red-800 dark:text-red-300">
                This will permanently delete your account and all data.
              </p>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => setShowDeleteConfirm(false)}>
                  Cancel
                </Button>
                <Button size="sm" variant="destructive" className="flex-1" onClick={handleDeleteAccount} data-testid="btn-confirm-delete">
                  Yes, Delete
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
