import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import TrainingApp from "./TrainingApp.jsx";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "./pages/Landing.tsx";
import Login from "./pages/Login.tsx";
import Index from "./pages/Index.tsx";
import RepDashboard from "./pages/RepDashboard.tsx";
import NotFound from "./pages/NotFound.tsx";
import { useAppStore } from "./lib/useAppStore.ts";
import { useEffect } from "react";

const queryClient = new QueryClient();

// Protected Route Component
const ProtectedRoute = ({ children, requireRole }: { children: React.ReactNode, requireRole?: 'admin' | 'rep' }) => {
  const user = useAppStore((state) => state.user);
  if (!user) return <Navigate to="/login" replace />;
  
  // Admins can go anywhere
  if (user.role === 'admin') return <>{children}</>;
  
  // Reps are restricted to their own ID
  if (requireRole === 'admin' && user.role !== 'admin') {
    return <Navigate to={`/rep/${user.id}`} replace />;
  }
  
  return <>{children}</>;
};

const App = () => {
  const fetchAllData = useAppStore((state) => state.fetchAllData);

  useEffect(() => {
    fetchAllData();
    const unsubscribe = useAppStore.getState().subscribeToRealtime();
    return () => {
      unsubscribe();
    };
  }, [fetchAllData]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/training" element={<TrainingApp />} />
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
        <Toaster />
        <Sonner />
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
