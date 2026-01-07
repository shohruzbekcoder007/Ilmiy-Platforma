import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Header } from "@/components/header";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import BrowsePage from "@/pages/browse";
import ArticleDetailPage from "@/pages/article-detail";
import SubmitPage from "@/pages/submit";
import DashboardPage from "@/pages/dashboard";
import ReviewsPage from "@/pages/reviews";
import EditorPage from "@/pages/editor";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/browse" component={BrowsePage} />
      <Route path="/article/:id" component={ArticleDetailPage} />
      <Route path="/submit" component={SubmitPage} />
      <Route path="/dashboard" component={DashboardPage} />
      <Route path="/reviews" component={ReviewsPage} />
      <Route path="/editor" component={EditorPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppLayout({ children }: { children: React.ReactNode }) {
  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1">
          <Header showSearch />
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="ilmiy-maqolalar-theme">
        <TooltipProvider>
          <AppLayout>
            <Router />
          </AppLayout>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
