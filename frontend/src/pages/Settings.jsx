import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  KeyRound,
  LogOut,
  Info,
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import API from "../services/api";

function SettingsPage({ onLogout }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const response = await API.get("/auth/me");
        const data = response.data || {};
        const user = data.user || data.profile || data;

        if (active) {
          setProfile(user);
          setError("");
        }
      } catch (err) {
        // The local user object is a fallback for installations whose
        // profile endpoint returns a different response shape.
        try {
          const storedUser = localStorage.getItem("user");
          if (active && storedUser) {
            setProfile(JSON.parse(storedUser));
          } else if (active) {
            setError(
              err.response?.data?.message ||
              "Unable to load account details."
            );
          }
        } catch {
          if (active) {
            setError("Unable to read saved account details.");
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const displayName =
    profile?.name ||
    profile?.full_name ||
    profile?.username ||
    "ThreatLens User";

  const email =
    profile?.email ||
    profile?.email_address ||
    "Email not available";

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordMessage("");

    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please complete all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError("Your new password must be different from the current password.");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await API.put("/auth/change-password", {
        currentPassword,
        newPassword
      });

      setPasswordMessage(
        response.data?.message ||
        "Password changed successfully. Please sign in again."
      );

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
    } catch (err) {
      setPasswordError(
        err.response?.data?.message ||
        "Unable to change password. Please try again."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field]
    }));
  };

  return (
    <div className="dashboard-content settings-content">
      <section className="welcome-section">
        <div>
          <div className="welcome-tag">
            <ShieldCheck size={14} />
            ACCOUNT PREFERENCES
          </div>
          <h1>
            Account <span>Settings</span>
          </h1>
          <p>Manage your ThreatLens AI account and security session.</p>
        </div>
      </section>

      <section className="settings-grid">
        <div className="panel settings-panel">
          <div className="panel-heading">
            <div>
              <h3>Profile Information</h3>
              <p>Your account details</p>
            </div>
            <UserRound size={22} className="intelligence-icon" />
          </div>

          {loading ? (
            <div className="empty-state">
              <RefreshCw size={22} />
              <p>Loading account details...</p>
            </div>
          ) : (
            <div className="settings-profile">
              <div className="settings-avatar">
                <UserRound size={26} />
              </div>
              <div className="settings-detail">
                <span>Full name</span>
                <strong>{displayName}</strong>
              </div>
              <div className="settings-detail">
                <span>Email address</span>
                <strong>
                  <Mail size={15} />
                  {email}
                </strong>
              </div>
              {error && <p className="settings-note">{error}</p>}
            </div>
          )}
        </div>

        <div className="panel settings-panel">
          <div className="panel-heading">
            <div>
              <h3>Account Security</h3>
              <p>Authentication and session status</p>
            </div>
            <KeyRound size={22} className="intelligence-icon" />
          </div>

          <div className="settings-security-row">
            <div className="settings-security-icon">
              <ShieldCheck size={20} />
            </div>
            <div>
              <strong>JWT authentication</strong>
              <p>Your account uses token-based authentication.</p>
            </div>
            <span className="connected-label">ACTIVE</span>
          </div>

          <div className="settings-security-row">
            <div className="settings-security-icon">
              <LockKeyholeFallback />
            </div>
            <div>
              <strong>Protected API access</strong>
              <p>Protected endpoints require a valid login token.</p>
            </div>
            <span className="connected-label">ENABLED</span>
          </div>

          <button
            type="button"
            className="settings-logout-button"
            onClick={onLogout}
          >
            <LogOut size={17} />
            Sign out of ThreatLens AI
          </button>
        </div>

        <div className="panel settings-panel settings-password">
          <div className="panel-heading">
            <div>
              <h3>Change Password</h3>
              <p>Update your account password securely</p>
            </div>
            <KeyRound size={22} className="intelligence-icon" />
          </div>

          <form className="settings-password-form" onSubmit={handlePasswordChange}>
            <label className="settings-password-field">
              <span>Current password</span>
              <div className="settings-password-input">
                <input
                  type={showPasswords.current ? "text" : "password"}
                  autoComplete="current-password"
                  value={passwordForm.currentPassword}
                  onChange={(event) =>
                    setPasswordForm((previous) => ({
                      ...previous,
                      currentPassword: event.target.value
                    }))
                  }
                  placeholder="Enter current password"
                  required
                />
                <button
                  type="button"
                  aria-label={showPasswords.current ? "Hide current password" : "Show current password"}
                  onClick={() => togglePasswordVisibility("current")}
                >
                  {showPasswords.current ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <label className="settings-password-field">
              <span>New password</span>
              <div className="settings-password-input">
                <input
                  type={showPasswords.new ? "text" : "password"}
                  autoComplete="new-password"
                  value={passwordForm.newPassword}
                  onChange={(event) =>
                    setPasswordForm((previous) => ({
                      ...previous,
                      newPassword: event.target.value
                    }))
                  }
                  placeholder="At least 8 characters"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  aria-label={showPasswords.new ? "Hide new password" : "Show new password"}
                  onClick={() => togglePasswordVisibility("new")}
                >
                  {showPasswords.new ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <label className="settings-password-field">
              <span>Confirm new password</span>
              <div className="settings-password-input">
                <input
                  type={showPasswords.confirm ? "text" : "password"}
                  autoComplete="new-password"
                  value={passwordForm.confirmPassword}
                  onChange={(event) =>
                    setPasswordForm((previous) => ({
                      ...previous,
                      confirmPassword: event.target.value
                    }))
                  }
                  placeholder="Re-enter new password"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  aria-label={showPasswords.confirm ? "Hide confirmation password" : "Show confirmation password"}
                  onClick={() => togglePasswordVisibility("confirm")}
                >
                  {showPasswords.confirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>

            <p className="settings-password-hint">
              Use at least 8 characters. After a successful change, sign in again with your new password.
            </p>

            {passwordError && (
              <div className="settings-password-message error" role="alert">
                <AlertCircle size={16} />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordMessage && (
              <div className="settings-password-message success" role="status">
                <CheckCircle2 size={16} />
                <span>{passwordMessage}</span>
              </div>
            )}

            <button
              className="settings-password-submit"
              type="submit"
              disabled={changingPassword}
            >
              {changingPassword ? "Updating password..." : "Update Password"}
            </button>

            {passwordMessage && (
              <button
                className="settings-signin-again"
                type="button"
                onClick={onLogout}
              >
                <LogOut size={16} />
                Sign out and sign in again
              </button>
            )}
          </form>
        </div>

        <div className="panel settings-panel settings-about">
          <div className="panel-heading">
            <div>
              <h3>About ThreatLens AI</h3>
              <p>Application information</p>
            </div>
            <Info size={22} className="intelligence-icon" />
          </div>
          <div className="settings-detail">
            <span>Application</span>
            <strong>ThreatLens AI</strong>
          </div>
          <div className="settings-detail">
            <span>Platform</span>
            <strong>Cybersecurity Intelligence Platform</strong>
          </div>
          <div className="settings-detail">
            <span>Threat intelligence</span>
            <strong>VirusTotal integration</strong>
          </div>
        </div>
      </section>

      <footer className="footer">
        <span>ThreatLens AI © 2026</span>
        <span>Account Settings</span>
      </footer>

      <style>{`
        .settings-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 18px;
          margin-top: 24px;
        }
        .settings-panel {
          padding: 22px;
          min-width: 0;
        }
        .settings-profile {
          display: grid;
          gap: 18px;
          margin-top: 22px;
        }
        .settings-avatar, .settings-security-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          color: #70b5ff;
          background: rgba(59, 130, 246, 0.15);
        }
        .settings-detail {
          display: grid;
          gap: 7px;
          padding: 12px 0;
          border-bottom: 1px solid rgba(148, 163, 184, 0.14);
          min-width: 0;
        }
        .settings-detail > span {
          color: #8294ad;
          font-size: 12px;
        }
        .settings-detail strong {
          color: #e5edf8;
          font-size: 14px;
          overflow-wrap: anywhere;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .settings-security-row {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 16px 0;
          border-bottom: 1px solid rgba(148, 163, 184, 0.14);
        }
        .settings-security-row > div:nth-child(2) {
          flex: 1;
          min-width: 0;
        }
        .settings-security-row strong {
          color: #e5edf8;
          font-size: 13px;
        }
        .settings-security-row p, .settings-note {
          color: #8294ad;
          font-size: 12px;
          margin: 5px 0 0;
        }
        .settings-logout-button {
          margin-top: 22px;
          width: 100%;
          min-height: 44px;
          border: 1px solid rgba(248, 113, 113, 0.35);
          border-radius: 9px;
          background: rgba(127, 29, 29, 0.18);
          color: #fca5a5;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          cursor: pointer;
          font: inherit;
          font-size: 13px;
        }
        .settings-logout-button:hover {
          background: rgba(127, 29, 29, 0.3);
        }
        .settings-about {
          grid-column: 1 / -1;
        }
        .settings-password-form {
          display: grid;
          gap: 14px;
          margin-top: 20px;
        }
        .settings-password-field {
          display: grid;
          gap: 7px;
          color: #9aabc2;
          font-size: 12px;
        }
        .settings-password-input {
          display: flex;
          align-items: center;
          min-height: 44px;
          border: 1px solid rgba(148, 163, 184, 0.24);
          border-radius: 9px;
          background: rgba(8, 16, 31, 0.62);
          overflow: hidden;
        }
        .settings-password-input:focus-within {
          border-color: #4b9cff;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.12);
        }
        .settings-password-input input {
          flex: 1;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #e5edf8;
          padding: 11px 12px;
          font: inherit;
          font-size: 13px;
        }
        .settings-password-input input::placeholder {
          color: #64748b;
        }
        .settings-password-input button {
          border: 0;
          background: transparent;
          color: #8da4c1;
          padding: 10px 12px;
          cursor: pointer;
          display: grid;
          place-items: center;
        }
        .settings-password-hint {
          margin: 0;
          color: #8294ad;
          font-size: 11px;
          line-height: 1.5;
        }
        .settings-password-message {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          border-radius: 8px;
          padding: 10px 12px;
          font-size: 12px;
          line-height: 1.5;
        }
        .settings-password-message.error {
          color: #fca5a5;
          background: rgba(127, 29, 29, 0.2);
          border: 1px solid rgba(248, 113, 113, 0.25);
        }
        .settings-password-message.success {
          color: #86efac;
          background: rgba(21, 128, 61, 0.16);
          border: 1px solid rgba(74, 222, 128, 0.22);
        }
        .settings-password-submit,
        .settings-signin-again {
          width: 100%;
          min-height: 43px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          font: inherit;
          font-size: 13px;
        }
        .settings-password-submit {
          border: 1px solid rgba(59, 130, 246, 0.5);
          background: linear-gradient(135deg, #2563eb, #3b82f6);
          color: #fff;
          font-weight: 600;
        }
        .settings-password-submit:disabled {
          opacity: 0.65;
          cursor: wait;
        }
        .settings-signin-again {
          border: 1px solid rgba(74, 222, 128, 0.3);
          background: rgba(21, 128, 61, 0.13);
          color: #86efac;
        }
        .settings-password {
          grid-column: 1 / -1;
        }
        @media (max-width: 760px) {
          .settings-grid { grid-template-columns: 1fr; }
          .settings-about, .settings-password { grid-column: auto; }
          .settings-security-row { align-items: flex-start; flex-wrap: wrap; }
        }
      `}</style>
    </div>
  );
}

function LockKeyholeFallback() {
  return <ShieldCheck size={20} />;
}

export default SettingsPage;
