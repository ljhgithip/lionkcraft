import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Cases from './pages/Cases';
import DemandDetail from './pages/DemandDetail';
import DemandHall from './pages/DemandHall';
import Designers from './pages/Designers';
import Home from './pages/Home';
import PublishDemand from './pages/PublishDemand';
import { DemandProvider } from './store/useDemandStore';

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <DemandProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/publish" element={<PublishDemand />} />
            <Route path="/hall" element={<DemandHall />} />
            <Route path="/cases" element={<Cases />} />
            <Route path="/designers" element={<Designers />} />
            <Route path="/demand/:id" element={<DemandDetail />} />
          </Route>
        </Routes>
      </DemandProvider>
    </BrowserRouter>
  );
}
