
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./Pages/Dashboard";
import InvoiceHistory from "./Pages/InvoiceHistory";
import InvoiceReview from "./Pages/InvoiceReview";

export default function App() {
  return (
    <BrowserRouter>

      <div className="min-h-screen bg-slate-50">

        <Sidebar />

        <div className="ml-64 min-h-screen">

          <Header />

          <main>

            <Routes>

              <Route
                path="/"
                element={<Dashboard />}
              />

              <Route
                path="/invoices"
                element={<InvoiceHistory />}
              />

              <Route
                path="/invoices/:id"
                element={<InvoiceReview />}
              />

            </Routes>

          </main>

        </div>

      </div>

    </BrowserRouter>
  );
}
