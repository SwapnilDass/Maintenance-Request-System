// the actual login form the user sees and types into
import { type FormEvent, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      // a deactivated account gets its own message (story #9), anything else is the usual one
      setError(
        axios.isAxiosError(err) && err.response?.status === 403
          ? err.response.data.error
          : "Invalid email or password."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-center">
      <div className="login-heading">
        <h1 className="app-title">Sign in to Maintenance Requests</h1>
      </div>
      <div className="card login-card">
        <form onSubmit={handleSubmit}>
          <label className="field">
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="field">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
      {/* accounts are created by an admin (story #9), there's no self sign-up */}
      <p className="login-callout">New here? Ask an admin to create your account.</p>
    </div>
  );
}
