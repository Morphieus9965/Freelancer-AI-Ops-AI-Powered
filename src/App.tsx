import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Inbox from './pages/Inbox';
import Clients from './pages/Clients';
import Proposals from './pages/Proposals';
import Tasks from './pages/Tasks';
import Integrations from './pages/Integrations';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page — no layout shell */}
        <Route path="/" element={<Landing />} />
        {/* App pages — wrapped in sidebar layout */}
        <Route path="/dashboard" element={<Layout><Dashboard /></Layout>} />
        <Route path="/inbox" element={<Layout><Inbox /></Layout>} />
        <Route path="/clients" element={<Layout><Clients /></Layout>} />
        <Route path="/proposals" element={<Layout><Proposals /></Layout>} />
        <Route path="/tasks" element={<Layout><Tasks /></Layout>} />
        <Route path="/integrations" element={<Layout><Integrations /></Layout>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;