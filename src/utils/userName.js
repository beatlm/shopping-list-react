import { auth } from "../firebase";
import { getCachedSession } from "./localCache";

// Nombre que se guarda en los productos y tiendas que crea cada usuario
export function getUserName(user) {
  if (user.displayName) return user.displayName;
  return user.email === "beatlm@gmail.com" ? "Bea" : "Rover";
}

// Mientras Firebase valida la sesión, usa el nombre guardado en el dispositivo
export function getLoggedUserName() {
  if (auth.currentUser) return getUserName(auth.currentUser);
  return getCachedSession()?.name || "";
}
