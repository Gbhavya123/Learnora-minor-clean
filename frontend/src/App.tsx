import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ThemeProvider } from "./components/ThemeProvider";
import ProtectedRoute from "./components/ProtectedRoute";
import StudentRoute from "./components/StudentRoute";
import AdminRoute from "./components/AdminRoute";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Groups from "./pages/Groups";
import GroupDetails from "./pages/GroupDetails";
import CreateGroup from "./pages/CreateGroup";
import Challenges from "./pages/Challenges";
import ChallengeDetails from "./pages/ChallengeDetails";
import Resources from "./pages/Resources";
import UploadResource from "./pages/UploadResource";
import Leaderboard from "./pages/Leaderboard";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <BrowserRouter>
    <TooltipProvider>
          <AuthProvider>
      <Toaster />
      <Sonner />
        <Routes>
          <Route path="/" element={<Layout><Home /></Layout>} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <StudentRoute>
                      <Layout><Dashboard /></Layout>
                    </StudentRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/groups"
                element={
                  <ProtectedRoute>
                    <StudentRoute>
                      <Layout><Groups /></Layout>
                    </StudentRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/groups/create"
                element={
                  <ProtectedRoute>
                    <StudentRoute>
                      <Layout><CreateGroup /></Layout>
                    </StudentRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/groups/:id"
                element={
                  <ProtectedRoute>
                    <StudentRoute>
                      <Layout><GroupDetails /></Layout>
                    </StudentRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/challenges"
                element={
                  <ProtectedRoute>
                    <StudentRoute>
                      <Layout><Challenges /></Layout>
                    </StudentRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/challenges/:id"
                element={
                  <ProtectedRoute>
                    <StudentRoute>
                      <Layout><ChallengeDetails /></Layout>
                    </StudentRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/resources"
                element={
                  <ProtectedRoute>
                    <StudentRoute>
                      <Layout><Resources /></Layout>
                    </StudentRoute>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/resources/upload"
                element={
                  <ProtectedRoute>
                    <StudentRoute>
                      <Layout><UploadResource /></Layout>
                    </StudentRoute>
                  </ProtectedRoute>
                }
              />
          <Route path="/leaderboard" element={<Layout><Leaderboard /></Layout>} />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Layout><Profile /></Layout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute>
                    <AdminRoute>
                      <Layout><Admin /></Layout>
                    </AdminRoute>
                  </ProtectedRoute>
                }
              />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
          </AuthProvider>
        </TooltipProvider>
      </BrowserRouter>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
