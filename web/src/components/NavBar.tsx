import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export function NavBar() {
  const { user, logout } = useAuth();
  const { count } = useCart();

  return (
    <header className="nav">
      <Link className="brand" to="/">
        Storefront
      </Link>
      <nav className="nav-links">
        <NavLink to="/" end>
          Catalogue
        </NavLink>
        <NavLink to="/cart">Cart{count > 0 ? ` (${count})` : ""}</NavLink>
        {user ? <NavLink to="/orders">Orders</NavLink> : null}
      </nav>
      <div className="nav-account">
        {user ? (
          <>
            <span className="muted">{user.name}</span>
            <button type="button" className="link" onClick={logout}>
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
