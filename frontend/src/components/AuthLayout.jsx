import Logo from "./Logo";

export default function AuthLayout({ children }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <span className="brand"><Logo />Athena</span>
        <div>
          <h2>Last minute? Still time.</h2>
          <p>Tell Athena what's due. It works out what to do first and when to do it.</p>
        </div>
        <div className="auth-lanes" aria-hidden="true">
          <div>Due today</div>
          <div>Tomorrow</div>
          <div>This week</div>
        </div>
      </aside>
      <main className="auth-form">
        <div>
          <span className="brand"><Logo />Athena</span>
          {children}
        </div>
      </main>
    </div>
  );
}
