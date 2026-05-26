import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

import GuestHome from "@/pages/guest-home";
import GuestClubs from "@/pages/guest-clubs";
import ClubDetail from "@/pages/club-detail";
import GuestEvents from "@/pages/guest-events";
import EventDetail from "@/pages/event-detail";
import Register from "@/pages/register";

import MemberDashboard from "@/pages/member-dashboard";
import MemberNotifications from "@/pages/member-notifications";
import MemberPoints from "@/pages/member-points";
import AIAssistant from "@/pages/ai-assistant";
import MemberProfile from "@/pages/member-profile";

import ManagerDashboard from "@/pages/manager-dashboard";
import ManagerClubInfo from "@/pages/manager-club-info";
import ManagerMembers from "@/pages/manager-members";
import ManagerEvents from "@/pages/manager-events";
import CreateEvent from "@/pages/manager-events-create";
import ManagerEventProposal from "@/pages/manager-event-proposal";
import ManagerCheckin from "@/pages/manager-checkin";
import ManagerKnowledge from "@/pages/manager-knowledge";
import ManagerTerms from "@/pages/manager-terms";
import ManagerAnnouncements from "@/pages/manager-announcements";
import ManagerPoints from "@/pages/manager-points";

import AdminDashboard from "@/pages/admin-dashboard";
import AdminClubs from "@/pages/admin-clubs";
import AdminEvents from "@/pages/admin-events";
import AdminAnnouncements from "@/pages/admin-announcements";
import AdminReports from "@/pages/admin-reports";
import AdminKnowledge from "@/pages/admin-knowledge";
import AdminSemesters from "@/pages/admin-semesters";
import AdminConfig from "@/pages/admin-config";

import IcpdpDashboard from "@/pages/icpdp-dashboard";
import IcpdpEvents from "@/pages/icpdp-events";
import IcpdpClubs from "@/pages/icpdp-clubs";
import IcpdpKnowledge from "@/pages/icpdp-knowledge";
import IcpdpAnnouncements from "@/pages/icpdp-announcements";
import IcpdpGovernance from "@/pages/icpdp-governance";

import AlumniDirectory from "@/pages/alumni-directory";
import AlumniMentorship from "@/pages/alumni-mentorship";
import AlumniProfileEdit from "@/pages/alumni-profile-edit";
import AlumniAiChat from "@/pages/alumni-ai-chat";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      {/* Guest */}
      <Route path="/" component={GuestHome} />
      <Route path="/clubs" component={GuestClubs} />
      <Route path="/clubs/:id" component={ClubDetail} />
      <Route path="/events" component={GuestEvents} />
      <Route path="/events/:id" component={EventDetail} />
      <Route path="/register" component={Register} />

      {/* Member */}
      <Route path="/dashboard" component={MemberDashboard} />
      <Route path="/notifications" component={MemberNotifications} />
      <Route path="/member/points" component={MemberPoints} />
      <Route path="/ai-assistant" component={AIAssistant} />
      <Route path="/profile" component={MemberProfile} />

      {/* Manager */}
      <Route path="/manager/dashboard" component={ManagerDashboard} />
      <Route path="/manager/club-info" component={ManagerClubInfo} />
      <Route path="/manager/members" component={ManagerMembers} />
      <Route path="/manager/events" component={ManagerEvents} />
      <Route path="/manager/events/create" component={CreateEvent} />
      <Route path="/manager/proposals" component={ManagerEventProposal} />
      <Route path="/manager/checkin" component={ManagerCheckin} />
      <Route path="/manager/knowledge" component={ManagerKnowledge} />
      <Route path="/manager/terms" component={ManagerTerms} />
      <Route path="/manager/announcements" component={ManagerAnnouncements} />
      <Route path="/manager/points" component={ManagerPoints} />

      {/* IC-PDP */}
      <Route path="/icpdp/dashboard" component={IcpdpDashboard} />
      <Route path="/icpdp/events" component={IcpdpEvents} />
      <Route path="/icpdp/clubs" component={IcpdpClubs} />
      <Route path="/icpdp/knowledge" component={IcpdpKnowledge} />
      <Route path="/icpdp/announcements" component={IcpdpAnnouncements} />
      <Route path="/icpdp/governance" component={IcpdpGovernance} />

      {/* Admin */}
      <Route path="/admin/dashboard" component={AdminDashboard} />
      <Route path="/admin/clubs" component={AdminClubs} />
      <Route path="/admin/events" component={AdminEvents} />
      <Route path="/admin/announcements" component={AdminAnnouncements} />
      <Route path="/admin/reports" component={AdminReports} />
      <Route path="/admin/knowledge" component={AdminKnowledge} />
      <Route path="/admin/semesters" component={AdminSemesters} />
      <Route path="/admin/config" component={AdminConfig} />

      {/* Alumni */}
      <Route path="/alumni/directory" component={AlumniDirectory} />
      <Route path="/alumni/mentorship" component={AlumniMentorship} />
      <Route path="/alumni/profile" component={AlumniProfileEdit} />
      <Route path="/alumni/ai-chat" component={AlumniAiChat} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Layout>
            <Router />
          </Layout>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
