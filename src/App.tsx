import { forwardRef } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { NotificationProvider } from "@/context/NotificationContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";
import HomePage from "./pages/HomePage";
import CampaignsPage from "./pages/CampaignsPage";
import CampaignDetailPage from "./pages/CampaignDetailPage";
import AnnouncementsPage from "./pages/AnnouncementsPage";
import AnnouncementDetailPage from "./pages/AnnouncementDetailPage";
import WinnersPage from "./pages/WinnersPage";
import RoletaPage from "./pages/RoletaPage";
import AffiliatesPage from "./pages/AffiliatesPage";
import MyTicketsPage from "./pages/MyTicketsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import SupportPage from "./pages/SupportPage";
import TermsPage from "./pages/TermsPage";
import PrivacyPage from "./pages/PrivacyPage";
import AdminPage from "./pages/AdminPage";
import ProfilePage from "./pages/ProfilePage";
import NotFound from "./pages/NotFound";


const queryClient = new QueryClient();

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 px-4 py-6 pt-20 max-w-[1100px] mx-auto w-full">
        {children}
      </main>
      <Footer />
    </div>
  );
}

function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <div className="pt-16">
        {children}
      </div>
    </div>
  );
}

const App = forwardRef<HTMLDivElement>(function App(_props, _ref) {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <NotificationProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <CookieConsent />
            <Routes>
              <Route path="/" element={<AppLayout><HomePage /></AppLayout>} />
              <Route path="/campanhas" element={<AppLayout><CampaignsPage /></AppLayout>} />
              <Route path="/campanha/:slug" element={<AppLayout><CampaignDetailPage /></AppLayout>} />
              <Route path="/comunicados" element={<AppLayout><AnnouncementsPage /></AppLayout>} />
              <Route path="/comunicado/:slug" element={<AppLayout><AnnouncementDetailPage /></AppLayout>} />
              <Route path="/ganhadores" element={<AppLayout><WinnersPage /></AppLayout>} />
              <Route path="/roleta" element={<AppLayout><RoletaPage /></AppLayout>} />
              <Route path="/afiliados" element={<AppLayout><AffiliatesPage /></AppLayout>} />
              <Route path="/meus-titulos" element={<AppLayout><MyTicketsPage /></AppLayout>} />
              <Route path="/login" element={<AppLayout><LoginPage /></AppLayout>} />
              <Route path="/register" element={<AppLayout><RegisterPage /></AppLayout>} />
              <Route path="/forgot-password" element={<AppLayout><ForgotPasswordPage /></AppLayout>} />
              <Route path="/reset-password" element={<AppLayout><ResetPasswordPage /></AppLayout>} />
              <Route path="/suporte" element={<AppLayout><SupportPage /></AppLayout>} />
              <Route path="/termos" element={<AppLayout><TermsPage /></AppLayout>} />
              <Route path="/privacidade" element={<AppLayout><PrivacyPage /></AppLayout>} />
              <Route path="/perfil" element={<AppLayout><ProfilePage /></AppLayout>} />
              <Route path="/admin" element={<AdminLayout><AdminPage /></AdminLayout>} />
              <Route path="*" element={<AppLayout><NotFound /></AppLayout>} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
        </NotificationProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
});

export default App;
