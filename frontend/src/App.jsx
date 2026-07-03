import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import { ToastProvider } from './components/ui/Toast';
import DispatchBoard from './pages/DispatchBoard';
import FleetOverview from './pages/FleetOverview';
import BookRide from './pages/BookRide';
import RideHistory from './pages/RideHistory';

export default function App() {
  return (
    <ToastProvider>
      <Layout>
        <Routes>
          <Route path="/"        element={<DispatchBoard />} />
          <Route path="/fleet"   element={<FleetOverview />} />
          <Route path="/book"    element={<BookRide />} />
          <Route path="/history" element={<RideHistory />} />
        </Routes>
      </Layout>
    </ToastProvider>
  );
}
