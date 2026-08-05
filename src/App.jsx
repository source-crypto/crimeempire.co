import './App.css'
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import VisualEditAgent from '@/lib/VisualEditAgent'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import PropertyMarket from './pages/PropertyMarket';
import CrewPerformance from './pages/CrewPerformance';
import MissionDirector from './pages/MissionDirector';
import CityCommand from './pages/CityCommand';
import WorldEventDirector from './pages/WorldEventDirector';
import CareerPaths from './pages/CareerPaths';
import ShiftManagement from './pages/ShiftManagement';
import PayrollManagement from './pages/PayrollManagement';
import Trends from './pages/Trends';
import EmpireCommand from './pages/EmpireCommand';
import LeadershipOffice from './pages/LeadershipOffice';
import Elections from './pages/Elections';
import UniversalEconomy from './pages/UniversalEconomy';
import CivilizationIntel from './pages/CivilizationIntel';
import CompetitorEngine from './pages/CompetitorEngine';
import CommandCenter from './pages/CommandCenter';
import CompetitorIntel from './pages/CompetitorIntel';
import TaxDashboard from './pages/TaxDashboard';
import BlackMarketBanking from './pages/BlackMarketBanking';
import PlayerAutomationCenter from './pages/PlayerAutomationCenter';
import CreatorStudio from './pages/CreatorStudio';
import CreatorStockExchange from './pages/CreatorStockExchange';
import InfluencerDashboard from './pages/InfluencerDashboard';
import LivingWorldHub from './pages/LivingWorldHub';

const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, isAuthenticated, navigateToLogin } = useAuth();

  // Show loading spinner while checking app public settings or auth
  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle authentication errors
  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      // Redirect to login automatically
      navigateToLogin();
      return null;
    }
  }

  // Render the main app
  return (
    <Routes>
      <Route path="/" element={
        <LayoutWrapper currentPageName={mainPageKey}>
          <MainPage />
        </LayoutWrapper>
      } />
      {Object.entries(Pages).map(([path, Page]) => (
        <Route
          key={path}
          path={`/${path}`}
          element={
            <LayoutWrapper currentPageName={path}>
              <Page />
            </LayoutWrapper>
          }
        />
      ))}
      <Route path="/PropertyMarket" element={
        <LayoutWrapper currentPageName="PropertyMarket">
          <PropertyMarket />
        </LayoutWrapper>
      } />
      <Route path="/CrewPerformance" element={
        <LayoutWrapper currentPageName="CrewPerformance">
          <CrewPerformance />
        </LayoutWrapper>
      } />
      <Route path="/MissionDirector" element={
        <LayoutWrapper currentPageName="MissionDirector">
          <MissionDirector />
        </LayoutWrapper>
      } />
      <Route path="/CityCommand" element={
        <LayoutWrapper currentPageName="CityCommand">
          <CityCommand />
        </LayoutWrapper>
      } />
      <Route path="/WorldEventDirector" element={
        <LayoutWrapper currentPageName="WorldEventDirector">
          <WorldEventDirector />
        </LayoutWrapper>
      } />
      <Route path="/CareerPaths" element={
        <LayoutWrapper currentPageName="CareerPaths">
          <CareerPaths />
        </LayoutWrapper>
      } />
      <Route path="/ShiftManagement" element={
        <LayoutWrapper currentPageName="ShiftManagement">
          <ShiftManagement />
        </LayoutWrapper>
      } />
      <Route path="/PayrollManagement" element={
        <LayoutWrapper currentPageName="PayrollManagement">
          <PayrollManagement />
        </LayoutWrapper>
      } />
      <Route path="/Trends" element={
        <LayoutWrapper currentPageName="Trends">
          <Trends />
        </LayoutWrapper>
      } />
      <Route path="/EmpireCommand" element={
        <LayoutWrapper currentPageName="EmpireCommand">
          <EmpireCommand />
        </LayoutWrapper>
      } />
      <Route path="/LeadershipOffice" element={
        <LayoutWrapper currentPageName="LeadershipOffice">
          <LeadershipOffice />
        </LayoutWrapper>
      } />
      <Route path="/Elections" element={
        <LayoutWrapper currentPageName="Elections">
          <Elections />
        </LayoutWrapper>
      } />
      <Route path="/UniversalEconomy" element={
        <LayoutWrapper currentPageName="UniversalEconomy">
          <UniversalEconomy />
        </LayoutWrapper>
      } />
      <Route path="/CivilizationIntel" element={
        <LayoutWrapper currentPageName="CivilizationIntel">
          <CivilizationIntel />
        </LayoutWrapper>
      } />
      <Route path="/CompetitorEngine" element={
        <LayoutWrapper currentPageName="CompetitorEngine">
          <CompetitorEngine />
        </LayoutWrapper>
      } />
      <Route path="/CommandCenter" element={
        <LayoutWrapper currentPageName="CommandCenter">
          <CommandCenter />
        </LayoutWrapper>
      } />
      <Route path="/CompetitorIntel" element={
        <LayoutWrapper currentPageName="CompetitorIntel">
          <CompetitorIntel />
        </LayoutWrapper>
      } />
      <Route path="/TaxDashboard" element={
        <LayoutWrapper currentPageName="TaxDashboard">
          <TaxDashboard />
        </LayoutWrapper>
      } />
      <Route path="/BlackMarketBanking" element={
        <LayoutWrapper currentPageName="BlackMarketBanking">
          <BlackMarketBanking />
        </LayoutWrapper>
      } />
      <Route path="/PlayerAutomationCenter" element={
        <LayoutWrapper currentPageName="PlayerAutomationCenter">
          <PlayerAutomationCenter />
        </LayoutWrapper>
      } />
      <Route path="/CreatorStudio" element={
        <LayoutWrapper currentPageName="CreatorStudio">
          <CreatorStudio />
        </LayoutWrapper>
      } />
      <Route path="/CreatorStockExchange" element={
        <LayoutWrapper currentPageName="CreatorStockExchange">
          <CreatorStockExchange />
        </LayoutWrapper>
      } />
      <Route path="/InfluencerDashboard" element={
        <LayoutWrapper currentPageName="InfluencerDashboard">
          <InfluencerDashboard />
        </LayoutWrapper>
      } />
      <Route path="/LivingWorldHub" element={
        <LayoutWrapper currentPageName="LivingWorldHub">
          <LivingWorldHub />
        </LayoutWrapper>
      } />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {

  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <NavigationTracker />
          <AuthenticatedApp />
        </Router>
        <Toaster />
        <VisualEditAgent />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App