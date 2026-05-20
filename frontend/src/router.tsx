import { createBrowserRouter } from "react-router";
import LandingPage from "./pages/LandingPage";
import ProblemsPage from "./pages/ProblemsPage";
import CreateProblemPage from "./pages/CreateProblemPage";
import PricingPage from "./pages/PricingPage";
import AboutPage from "./pages/AboutPage";
import Layout from "./pages/Layout";
import MockTestsPage from "./pages/MockTestsPage";
import CreateMockTestPage from "./pages/CreateMockTestPage";
import MockTestDetailPage from "./pages/MockTestDetailPage";
import InterviewsPage from "./pages/InterviewsPage";
import PeerMeetingPage from "./pages/PeerMeetingPage";
import CreateRoomPage from "./pages/CreateRoomPage";
import SettingsPage from "./pages/SettingsPage";
import RoomPage from "./pages/RoomPage";
import ProblemDetailPage from "./pages/ProblemDetailPage";
import MockTestArenaPage from "./pages/MockTestArenaPage";

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/about',
    element: <AboutPage />,
  },
  {
    path: '/pricing',
    element: <PricingPage />,
  },
  {
    path: '/mock-tests/arena/:id',
    element: <MockTestArenaPage />,
  },
  {
    path: '/room/:id',
    element: <RoomPage />,
  },
  {
    path: '/problems/:id',
    element: <ProblemDetailPage />,
  },
  {
    element: <Layout />,
    children: [
      {
        path: '/problems',
        element: <ProblemsPage />,
      },
      {
        path: '/problems/create',
        element: <CreateProblemPage />,
      },
      {
        path: '/mock-tests',
        element: <MockTestsPage />,
      },
      {
        path: '/mock-tests/create',
        element: <CreateMockTestPage />,
      },
      {
        path: '/mock-tests/:id',
        element: <MockTestDetailPage />,
      },
      {
        path: '/interviews',
        element: <InterviewsPage />,
      },
      {
        path: '/peer-meeting',
        element: <PeerMeetingPage />,
      },
      {
        path: '/peer-meeting/create',
        element: <CreateRoomPage />,
      },
      {
        path: '/settings',
        element: <SettingsPage />,
      },
    ]
  }
])