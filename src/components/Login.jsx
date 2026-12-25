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
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-medium p-8 sm:p-10 slideUp">
          <div className="text-center mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">Shopping List</h1>
            <p className="text-gray-600 text-sm">v24122026 </p>
          </div>

          <form onSubmit={signIn} className="space-y-6">
            <div className="relative">
              <input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors bg-gray-50 placeholder-gray-400"
                placeholder="tu@email.com"
              />
              <label htmlFor="email" className="absolute -top-2.5 left-4 bg-white px-1 text-sm font-medium text-gray-700">
                Email
              </label>
            </div>

            <div className="relative">
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors bg-gray-50 placeholder-gray-400"
                placeholder="Contraseña"
              />
              <label htmlFor="password" className="absolute -top-2.5 left-4 bg-white px-1 text-sm font-medium text-gray-700">
                Contraseña
              </label>
            </div>

            {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-6 rounded-lg font-semibold text-white text-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 active:scale-95 transition-all shadow-medium hover:shadow-lg disabled:opacity-60"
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
