import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "../firebase";
import {
  clearLocalCache,
  getCachedSession,
  saveSession,
} from "../utils/localCache";
import { getUserName } from "../utils/userName";
import Loading from "./Loading";

// Solo muestra las rutas hijas si hay una sesión guardada en el dispositivo
export function RequireAuth() {
  const [user, loading] = useAuthState(auth);

  useEffect(() => {
    if (loading) return;
    if (user) saveSession(getUserName(user));
    else clearLocalCache();
  }, [user, loading]);

  // Con sesión previa se entra ya; Firebase la valida por detrás
  if (loading) return getCachedSession() ? <Outlet /> : <Loading />;
  if (!user) return <Navigate to="/" replace />;
  return <Outlet />;
}

export default RequireAuth;
