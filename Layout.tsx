import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Home, ListOrdered, Bell, User, Scale } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNotifications } from "@/hooks/use-notifications";
import { Badge } from "@/components/ui/badge";

interface LayoutProps {
  children: ReactNode;
  /**
   * When true the bottom navigation bar is hidden.  In this mini‑app we
   * always hide the navigation bar because all navigation happens via
   * buttons and links on the pages themselves.  Defaults to `true`.
   */
  hideNav?: boolean;
}

export function Layout({ children, hideNav = true }: LayoutProps) {
  const [location] = useLocation();
  const { data: notifications } = useNotifications();
  
  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;

  /**
   * Navigation items have been removed because the design no longer uses
   * a bottom navigation bar.  All primary routes are accessible via
   * links on the pages themselves.  The empty array is
   * preserved to avoid runtime errors if the mapping below is ever
   * re‑enabled.
   */
  const navItems: Array<{ href: string; icon: any; label: string; badge?: number }> = [];

  return (
    <div className="min-h-screen bg-background text-foreground flex justify-center">
      {/* Mobile App Container */}
      <div className="w-full max-w-md relative flex flex-col min-h-screen border-x border-white/5 shadow-2xl shadow-black bg-background/50">
        
        {/* Main Content Area */}
        <main className={`flex-1 overflow-x-hidden ${hideNav ? 'pb-0' : 'pb-24'}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Bottom Navigation removed: the mini‑app now relies on page‑level
        links and actions for navigation.  If needed in the future,
        navItems and this block can be restored. */}
      </div>
    </div>
  );
}
