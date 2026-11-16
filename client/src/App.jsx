import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import CampaignDetail from "./pages/CampaignDetail";
import CreateCampaign from "./pages/CreateCampaign";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";

// App sets up the router and renders the Navbar on every page.
// BrowserRouter → enables URL-based navigation
// Routes → picks which page component to show based on the current URL
// Route → maps a URL pattern to a page component

function App() {
  return (
    <BrowserRouter>
      {/* Navbar appears on every page (it's outside <Routes>) */}
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/campaigns/new" element={<CreateCampaign />} />
        <Route path="/campaigns/:id" element={<CampaignDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
