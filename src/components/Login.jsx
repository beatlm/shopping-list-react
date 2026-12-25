import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { getCachedSession } from "../utils/localCache";
import Loading from "./Loading";

const ERROR_MESSAGES = {
  "auth/network-request-failed": "No hay conexión. Inténtalo de nuevo.",
  "auth/too-many-requests": "Demasiados intentos. Espera unos minutos.",
  "auth/invalid-credential": "Email o contraseña incorrectos.",
  "auth/invalid-email": "Email o contraseña incorrectos.",
  "auth/user-not-found": "Email o contraseña incorrectos.",
  "auth/wrong-password": "Email o contraseña incorrectos.",
};

export function Login() {
  const [user, loading] = useAuthState(auth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const signIn = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      // Firebase guarda la sesión en el dispositivo; al entrar se redirige abajo
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError(ERROR_MESSAGES[err.code] || "No se ha podido iniciar sesión.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !getCachedSession()) return <Loading />;
  if (user || loading) return <Navigate to="/shops" replace />;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="slideUp">
          <div className="text-center mb-8">
            <img src="/icon-192.png" alt="" className="w-20 h-20 mx-auto mb-5 rounded-[18px]" />
            <h1 className="text-[34px] leading-tight font-bold tracking-tight mb-1">Shopping List</h1>
            <p className="muted text-[13px]">v24122026 </p>
          </div>

          <form onSubmit={signIn} className="space-y-6">
            <div>
              <label htmlFor="email" className="block mb-1.5 text-[15px] muted">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="text-field w-full h-12 !rounded-xl"
                placeholder="tu@email.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block mb-1.5 text-[15px] muted">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="text-field w-full h-12 !rounded-xl"
                placeholder="Contraseña"
              />
            </div>

            {error && <p role="alert" className="text-destructive text-[15px]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="primary-button w-full h-12 !rounded-xl disabled:opacity-60"
            >
              {submitting ? "Entrando..." : "Entrar"}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
export default Login;
