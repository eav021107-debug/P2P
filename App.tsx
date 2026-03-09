import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Dashboard from "./pages/Dashboard";
import OrdersList from "./pages/OrdersList";
import CreateOrder from "./pages/CreateOrder";
import OrderView from "./pages/OrderView";
import DisputesList from "./pages/DisputesList";
import DisputeView from "./pages/DisputeView";
import Support from "./pages/Support";
import SupportView from "./pages/SupportView";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/orders" component={OrdersList} />
      <Route path="/orders/new" component={CreateOrder} />
      <Route path="/orders/:id" component={OrderView} />
      <Route path="/disputes" component={DisputesList} />
      <Route path="/disputes/new" component={DisputesList} /> {/* Fallback for simplified UI */}
      <Route path="/disputes/:id" component={DisputeView} />
      <Route path="/support" component={Support} />
      <Route path="/support/:id" component={SupportView} />
      <Route path="/notifications" component={Notifications} />
      <Route path="/profile" component={Profile} />
      <Route path="/admin" component={Admin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="dark">
          <Toaster />
          <Router />
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
