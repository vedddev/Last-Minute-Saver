import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";
import PasswordInput from "../components/PasswordInput";
import { errorText } from "../utils/tasks";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await register(name.trim(), email, password);
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(errorText(err, "Couldn't reach Athena. Check your connection and try again."));
      setBusy(false);
    }
  };

  return (
    <AuthLayout>
      <h1>Create an account</h1>
      <p>Already have one? <Link to="/login">Log in</Link></p>
      <form onSubmit={submit}>
        {error && <p className="notice" role="alert">{error}</p>}
        <label className="field"><span>Name</span><input className="input" required maxLength={100} pattern=".*\S.*" title="Enter your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="field"><span>Email</span><input className="input" type="email" required maxLength={120} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="field"><span>Password (6 or more characters)</span><PasswordInput required minLength={6} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        <button className="btn btn-primary" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
      </form>
    </AuthLayout>
  );
}
