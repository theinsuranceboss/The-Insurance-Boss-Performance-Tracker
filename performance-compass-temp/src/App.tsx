import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "./pages/Landing.tsx";
import Login from "./pages/Login.tsx";
import Index from "./pages/Index.tsx";
import RepDashboard from "./pages/RepDashboard.tsx";
import NotFound from "./pages/NotFound.tsx";
import { useAppStore } from "./lib/useAppStore.ts";

const queryClient = new QueryClient();

// Protected Route Component
const ProtectedRoute = ({ children, requireRole }: { children: React.ReactNode, requireRole?: 'admin' | 'rep' }) => {
  const user = useAppStore((state) => state.user);
  if (!user) return <Navigate to="/login" replace />;
  if (requireRole === 'admin' && user.role !== 'admin') return <Navigate to={`/rep/${user.id}`} replace />;
  if (requireRole === 'rep' && user.role === 'admin') return <Navigate to="/admin" replace />;
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={
            <ProtectedRoute requireRole="admin">
              <Index />
            </ProtectedRoute>
          } />
          <Route path="/rep/:id" element={
            <ProtectedRoute requireRole="rep">
              <RepDashboard />
            </ProtectedRoute>
          } />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
