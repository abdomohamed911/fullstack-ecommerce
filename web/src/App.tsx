import type { ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { IS_DEMO } from "./api/client";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { useAuth } from "./context/AuthContext";
import { useRevealAll } from "./hooks/useReveal";
import { Cart } from "./pages/Cart";
import { Checkout } from "./pages/Checkout";
import { Home } from "./pages/Home";
import { Login } from "./pages/Login";
import { Orders } from "./pages/Orders";
import { ProductDetail } from "./pages/ProductDetail";
import { Wishlist } from "./pages/Wishlist";

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="notice">Checking your session…</p>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return <>{children}</>;
}

export default function App() {
  useRevealAll();

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {IS_DEMO ? (
        <p className="demo-strip">
          Static demo: the catalogue, sign-in and orders run in this browser against sample data, with
          no server behind them. The Express, MongoDB and Redis API is in the repository.
        </p>
      ) : null}
      <SiteHeader />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:slug" element={<ProductDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/checkout"
            element={
              <RequireAuth>
                <Checkout />
              </RequireAuth>
            }
          />
          <Route
            path="/orders"
            element={
              <RequireAuth>
                <Orders />
              </RequireAuth>
            }
          />
          <Route
            path="*"
            element={
              <section className="page-narrow">
                <h1>Page not found</h1>
                <p className="notice">
                  That address does not exist. <a href="./">Back to the catalogue</a>.
                </p>
              </section>
            }
          />
        </Routes>
      </main>
      <SiteFooter />
    </div>
  );
}
