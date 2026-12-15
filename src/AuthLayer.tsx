
import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { X, User as UserIcon, Mail, Lock, LogOut } from "lucide-react";
import { auth } from "./firebase";
import "./Auth.css";

type AuthMode = "login" | "register";

export default function AuthLayer() {
  const [user, setUser] = useState<User | null>(null);
  const [navTarget, setNavTarget] = useState<HTMLElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return unsubscribe;
  }, []);

  useEffect(() => {
    const target = document.querySelector<HTMLElement>(".nav-actions");
    if (target) setNavTarget(target);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setError("");
      setPassword("");
    }
  }, [isOpen]);

  function getErrorMessage(code: string) {
    switch (code) {
      case "auth/email-already-in-use":
        return "Этот адрес электронной почты уже зарегистрирован.";
      case "auth/invalid-email":
        return "Введите корректный адрес электронной почты.";
      case "auth/weak-password":
        return "Пароль должен содержать не менее 6 символов.";
      case "auth/invalid-credential":
        return "Неверная почта или пароль.";
      case "auth/popup-closed-by-user":
        return "Окно входа Google было закрыто.";
      case "auth/popup-blocked":
        return "Браузер заблокировал всплывающее окно.";
      case "auth/too-many-requests":
        return "Слишком много попыток. Попробуйте позже.";
      default:
        return "Не удалось выполнить действие. Попробуйте ещё раз.";
    }
  }

  async function handleEmailAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }

      setIsOpen(false);
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String(err.code)
          : "";
      setError(getErrorMessage(code));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleAuth() {
    setError("");
    setLoading(true);

    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setIsOpen(false);
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String(err.code)
          : "";
      setError(getErrorMessage(code));
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await signOut(auth);
      setIsOpen(false);
    } catch {
      setError("Не удалось выйти из аккаунта.");
    }
  }

  return (
    <>
      {navTarget &&
        createPortal(
          <button
            className="netora-auth-nav"
            type="button"
            onClick={() => setIsOpen(true)}
          >
            {user ? (
              <>
                <UserIcon size={16} />
                <span>Аккаунт</span>
              </>
            ) : (
              "Войти"
            )}
          </button>,
          navTarget,
        )}

      {isOpen &&
        createPortal(
          <div
            className="netora-auth-overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setIsOpen(false);
            }}
          >
            <section
              className="netora-auth-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="netora-auth-title"
            >
              <button
                className="netora-auth-close"
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Закрыть"
              >
                <X size={20} />
              </button>

              {user ? (
                <div className="netora-auth-content">
                  <div className="netora-auth-icon">
                    <UserIcon size={27} />
                  </div>

                  <h2 id="netora-auth-title">Ваш аккаунт</h2>
                  <p className="netora-auth-description">
                    Вы вошли в NETORA.
                  </p>

                  <div className="netora-auth-user">
                    <strong>{user.displayName || "Пользователь NETORA"}</strong>
                    <span>{user.email}</span>
                  </div>

                  <button
                    className="netora-auth-submit"
                    type="button"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    Выйти из аккаунта
                  </button>

                  {error && <p className="netora-auth-error">{error}</p>}
                </div>
              ) : (
                <div className="netora-auth-content">
                  <div className="netora-auth-icon">
                    <UserIcon size={27} />
                  </div>

                  <h2 id="netora-auth-title">
                    {mode === "login" ? "С возвращением" : "Создать аккаунт"}
                  </h2>

                  <p className="netora-auth-description">
                    {mode === "login"
                      ? "Войдите в свой аккаунт NETORA."
                      : "Зарегистрируйтесь, чтобы пользоваться возможностями NETORA."}
                  </p>

                  <button
                    className="netora-auth-google"
                    type="button"
                    onClick={handleGoogleAuth}
                    disabled={loading}
                  >
                    <svg viewBox="0 0 48 48" aria-hidden="true">
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.62 5.91c4.45-4.11 7.15-10.17 7.15-17.56Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.75-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.55 2.56 10.78l7.97-6.19Z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.42-4.84 2.26-8.28 2.26-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                      />
                    </svg>
                    Продолжить с Google
                  </button>

                  <div className="netora-auth-divider">
                    <span>или через электронную почту</span>
                  </div>

                  <form onSubmit={handleEmailAuth}>
                    <label className="netora-auth-label">
                      Электронная почта
                      <span className="netora-auth-input-wrap">
                        <Mail size={17} />
                        <input
                          type="email"
                          value={email}
                          onChange={(event) => setEmail(event.target.value)}
                          placeholder="you@example.com"
                          autoComplete="email"
                          required
                        />
                      </span>
                    </label>

                    <label className="netora-auth-label">
                      Пароль
                      <span className="netora-auth-input-wrap">
                        <Lock size={17} />
                        <input
                          type="password"
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          placeholder="Минимум 6 символов"
                          autoComplete={
                            mode === "login"
                              ? "current-password"
                              : "new-password"
                          }
                          minLength={6}
                          required
                        />
                      </span>
                    </label>

                    {error && (
                      <p className="netora-auth-error">{error}</p>
                    )}

                    <button
                      className="netora-auth-submit"
                      type="submit"
                      disabled={loading}
                    >
                      {loading
                        ? "Подождите..."
                        : mode === "login"
                          ? "Войти"
                          : "Создать аккаунт"}
                    </button>
                  </form>

                  <p className="netora-auth-switch">
                    {mode === "login"
                      ? "Ещё нет аккаунта?"
                      : "Уже есть аккаунт?"}{" "}
                    <button
                      type="button"
                      onClick={() =>
                        setMode(mode === "login" ? "register" : "login")
                      }
                    >
                      {mode === "login" ? "Регистрация" : "Войти"}
                    </button>
                  </p>
                </div>
              )}
            </section>
          </div>,
          document.body,
        )}
    </>
  );
}
