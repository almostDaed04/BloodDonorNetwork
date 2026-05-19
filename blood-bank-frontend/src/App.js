import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import "./App.css";

import Home from "./pages/home";
import DonorsPage from "./pages/donorsPage";
import DonationsPage from "./pages/donationsPage";
import RequestsPage from "./pages/requestPage";

function App() {
  return (
    <BrowserRouter>
      <div className="navbar">
        <h2>🩸 Blood Bank</h2>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/donors">Donors</Link>
          <Link to="/donations">Donations</Link>
          <Link to="/requests">Requests</Link>
        </div>
      </div>

      <div className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/donors" element={<DonorsPage />} />
          <Route path="/donations" element={<DonationsPage />} />
          <Route path="/requests" element={<RequestsPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;