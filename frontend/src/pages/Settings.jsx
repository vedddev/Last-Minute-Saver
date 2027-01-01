import { useState } from "react";
import api from "../services/api";
import Dialog from "../components/Dialog";
import PasswordInput from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";
import { useTasks } from "../context/tasksContext";
import { errorText } from "../utils/tasks";
import { currentTheme, setTheme } from "../utils/theme";

// Runs a request while tracking its busy and error state
function useAction(fallback) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const run = async (action) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(errorText(e, fallback));
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
}

const ErrorNote = ({ text }) => text && <p className="notice" role="alert">{text}</p>;

function Profile() {
  const { user, refreshUser } = useAuth();
  const { notify } = useTasks();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const { busy, error, run } = useAction("Your profile couldn't be saved. Try again.");

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      await api.put("/auth/profile", { name, email });
      await refreshUser();
      notify("Profile saved");
    });
  };

  return (
    <form className="stack" onSubmit={submit}>
      <label className="field"><span>Name</span><input className="input" required maxLength={100} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="field"><span>Email</span><input className="input" type="email" required maxLength={120} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <ErrorNote text={error} />
      <button className="btn btn-primary" disabled={busy || (name === user.name && email === user.email)}>Save profile</button>
    </form>
  );
}

function Password() {
  const { notify } = useTasks();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const { busy, error, run } = useAction("Your password couldn't be changed. Try again.");

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      await api.put("/auth/password", { current_password: current, new_password: next });
      setCurrent("");
      setNext("");
      notify("Password changed");
    });
  };

  return (
    <form className="stack" onSubmit={submit}>
      <label className="field"><span>Current password</span><PasswordInput required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} /></label>
      <label className="field"><span>New password (6 or more characters)</span><PasswordInput required minLength={6} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} /></label>
      <ErrorNote text={error} />
      <button className="btn btn-primary" disabled={busy || !current || next.length < 6}>Change password</button>
    </form>
  );
}

function DeleteDialog({ onClose }) {
  const { logout } = useAuth();
  const [typed, setTyped] = useState("");
  const { busy, error, run } = useAction("Your account couldn't be deleted. Try again.");

  return (
    <Dialog title="Delete your account?" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); run(async () => { await api.delete("/auth/account"); logout(); }); }}>
        <p className="muted">Your account and all your tasks will be removed for good. This can't be undone.</p>
        <label className="field"><span>Type DELETE to confirm</span><input className="input" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} /></label>
        <ErrorNote text={error} />
        <footer>
          <button type="button" className="btn" onClick={onClose}>Keep account</button>
          <button className="btn btn-danger" disabled={typed !== "DELETE" || busy}>Delete account</button>
        </footer>
      </form>
    </Dialog>
  );
}

export default function Settings() {
  const { logout } = useAuth();
  const [theme, setLocalTheme] = useState(currentTheme);
  const [deleting, setDeleting] = useState(false);

  return (
    <main className="page settings">
      <div className="page-head"><h1>Settings</h1></div>
      <div className="panel" style={{ paddingBlock: 0 }}>
        <section className="setting">
          <div><h2>Profile</h2><p>You sign in with this email.</p></div>
          <Profile />
        </section>
        <section className="setting">
          <div><h2>Appearance</h2><p>Saved on this device.</p></div>
          <div className="segments" role="group" aria-label="Theme" style={{ justifySelf: "start", background: "var(--sunken)" }}>
            {["light", "dark"].map((name) => (
              <button key={name} type="button" aria-pressed={theme === name} onClick={() => { setTheme(name); setLocalTheme(name); }}>
                {name === "light" ? "Light" : "Dark"}
              </button>
            ))}
          </div>
        </section>
        <section className="setting">
          <div><h2>Password</h2></div>
          <Password />
        </section>
        <section className="setting">
          <div><h2>Account</h2></div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <button type="button" className="btn" onClick={logout}>Log out</button>
            <button type="button" className="btn btn-danger" onClick={() => setDeleting(true)}>Delete account</button>
          </div>
        </section>
      </div>
      {deleting && <DeleteDialog onClose={() => setDeleting(false)} />}
    </main>
  );
}
