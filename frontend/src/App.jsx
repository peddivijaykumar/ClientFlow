
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./components/Layout";

import Dashboard from "./pages/Dashboard";
import Clients from "./pages/Clients";
import Followups from "./pages/Followups";
import Proposals from "./pages/Proposals";

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/followups" element={<Followups />} />
          <Route path="/proposals" element={<Proposals />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
