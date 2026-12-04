import { AnimatePresence, motion } from "framer-motion";
import { Route, Switch, useLocation } from "wouter";
import { Shell } from "@/components/Shell";
import { StoreProvider } from "@/lib/store";
import { ToastViewport } from "@/lib/toast";
import { Advisor } from "@/pages/Advisor";
import { Budget } from "@/pages/Budget";
import { CalendarPage } from "@/pages/CalendarPage";
import { Dashboard } from "@/pages/Dashboard";
import { Landing } from "@/pages/Landing";
import { NotFound } from "@/pages/NotFound";
import { Pricing } from "@/pages/Pricing";
import { Subscriptions } from "@/pages/Subscriptions";

const appRoutes: { path: string; element: React.ReactNode }[] = [
  { path: "/app", element: <Dashboard /> },
  { path: "/app/subscriptions", element: <Subscriptions /> },
  { path: "/app/advisor", element: <Advisor /> },
  { path: "/app/calendar", element: <CalendarPage /> },
  { path: "/app/budget", element: <Budget /> },
];

function AppRoutes() {
  const [location] = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        <Switch location={location}>
          <Route path="/" component={Landing} />
          <Route path="/pricing" component={Pricing} />
          {appRoutes.map(route => (
            <Route key={route.path} path={route.path}>
              {route.element}
            </Route>
          ))}
          <Route component={NotFound} />
        </Switch>
      </motion.div>
    </AnimatePresence>
  );
}

function AppRoutesWithShell() {
  const [location] = useLocation();
  if (location.startsWith("/app")) {
    return (
      <Shell>
        <AppRoutes />
      </Shell>
    );
  }
  return <AppRoutes />;
}

export default function App() {
  return (
    <StoreProvider>
      <AppRoutesWithShell />
      <ToastViewport />
    </StoreProvider>
  );
}
