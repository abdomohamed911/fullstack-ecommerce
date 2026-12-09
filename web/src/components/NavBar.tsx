import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export function NavBar() {
  const { user, logout } = useAuth();
  const { count } = useCart();

  return (
    <header className="site-header">
      <Link className="wordmark" to="/">
        Halden
      </Link>
      <nav className="site-nav" aria-label="Main">
        <NavLink to="/" end>
          Catalogue
        </NavLink>
        <NavLink to="/cart">
          Cart{count > 0 ? <span className="nav-count">{count}</span> : null}
        </NavLink>
        {user ? <NavLink to="/orders">Orders</NavLink> : null}
      </nav>
      <div className="site-account">
        {user ? (
          <>
            <span className="account-name">{user.name}</span>
            <button type="button" className="btn btn-quiet" onClick={logout}>
              Sign out
            </button>
          </>
        ) : (
          <NavLink to="/login">Sign in</NavLink>
        )}
      </div>
    </header>
  );
}
