import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { Layout } from "@/components/layout";
import { useAuth } from "@/lib/auth";
import { setBaseUrl } from "@workspace/api-client-react";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Parser from "@/pages/parser";
import Dashboard from "@/pages/dashboard";
import Pricing from "@/pages/pricing";
import UserDashboard from "@/pages/user-dashboard";
import AdminDashboard from "@/pages/admin-dashboard";
import Landing from "@/pages/landing";
import SignIn from "@/pages/signin";
import SignUp from "@/pages/signup";
import Settings from "@/pages/settings";
import Terms from "@/pages/terms";
import Privacy from "@/pages/privacy";
import BillingGuide from "@/pages/billing-guide";
import Cookies from "@/pages/cookies";
import InvoiceMaker from "@/pages/invoice-maker";
import Integrations from "@/pages/integrations";

// Wire the API base URL once at startup.
// In Replit the shared proxy routes /api/* to the API server automatically.
// On Vercel, set VITE_API_URL=https://receiptai-api.onrender.com so all
// fetch calls are directed to the Render backend instead of the CDN.
const apiUrl = import.meta.env.VITE_API_URL as string | undefined;
if (apiUrl) {
  setBaseUrl(apiUrl);
}

const queryClient = new QueryClient();

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isLoggedIn } = useAuth();
  const [location] = useLocation();
  if (!isLoggedIn) {
    return <Redirect to={`/signin?next=${encodeURIComponent(location)}`} />;
  }
  return <>{children}</>;
}

function AdminGuard({ children }: { children: React.ReactNode }) {
  const { isAdmin, isLoggedIn } = useAuth();
  if (!isLoggedIn) return <Redirect to="/signin" />;
  if (!isAdmin) return <Redirect to="/" />;
  return <>{children}</>;
}

function Router() {
  const { isLoggedIn } = useAuth();

  return (
    <Switch>
      <Route path="/landing" component={Landing} />
      <Route path="/signin" component={SignIn} />
      <Route path="/signup" component={SignUp} />

      <Route path="/">
        {isLoggedIn ? (
          <Layout>
            <Home />
          </Layout>
        ) : (
          <Landing />
        )}
      </Route>

      <Route path="/parser">
        <AuthGuard>
          <Layout><Parser /></Layout>
        </AuthGuard>
      </Route>

      <Route path="/dashboard">
        <AuthGuard>
          <Layout><Dashboard /></Layout>
        </AuthGuard>
      </Route>

      <Route path="/pricing">
        <AuthGuard>
          <Layout><Pricing /></Layout>
        </AuthGuard>
      </Route>

      <Route path="/account">
        <AuthGuard>
          <Layout><UserDashboard /></Layout>
        </AuthGuard>
      </Route>

      <Route path="/settings">
        <AuthGuard>
          <Layout><Settings /></Layout>
        </AuthGuard>
      </Route>

      <Route path="/admin">
        <AdminGuard>
          <Layout><AdminDashboard /></Layout>
        </AdminGuard>
      </Route>

      <Route path="/invoice">
        <AuthGuard>
          <Layout><InvoiceMaker /></Layout>
        </AuthGuard>
      </Route>

      <Route path="/integrations">
        <AuthGuard>
          <Layout><Integrations /></Layout>
        </AuthGuard>
      </Route>

      <Route path="/terms" component={Terms} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/billing-guide" component={BillingGuide} />
      <Route path="/cookies" component={Cookies} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="receiptai-theme">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
