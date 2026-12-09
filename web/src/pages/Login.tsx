import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { IS_DEMO } from "../api/client";
import { useAuth } from "../context/AuthContext";

export function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const target = (location.state as { from?: string } | null)?.from ?? "/";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === "login") await login(email, password);
      else await register(email, password, name);
      navigate(target, { replace: true });
    } catch (cause) {
      setError((cause as Error).message || "That did not work. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="page-narrow">
      <h1>{mode === "login" ? "Sign in" : "Create an account"}</h1>
      <form className="form" onSubmit={submit}>
        {mode === "register" ? (
          <div className="field">
            <label className="label" htmlFor="name">
              Name
            </label>
            <input
              id="name"
              required
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
        ) : null}
        <div className="field">
          <label className="label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="field">
          <label className="label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={mode === "register" ? 8 : 1}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Working…" : mode === "login" ? "Sign in" : "Create account"}
        </button>
        {IS_DEMO ? (
          <div className="demo-callout" role="note">
            <p>
              Demo sign-in: <span className="mono">demo@example.com</span> with password{" "}
              <span className="mono">demo1234</span>. Any email and password work, because there is no
              server to check them, and the account exists only in this browser.
            </p>
          </div>
        ) : null}
      </form>
      <p className="notice">
        {mode === "login" ? "No account yet?" : "Already registered?"}{" "}
        <button
          type="button"
          className="btn btn-quiet"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
        >
          {mode === "login" ? "Create one" : "Sign in"}
        </button>
      </p>
    </section>
  );
}
