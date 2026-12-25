import { signOut } from "firebase/auth";
import {
  clearIndexedDbPersistence,
  terminate,
  waitForPendingWrites,
} from "firebase/firestore";
import { auth, db } from "../firebase";
import { clearLocalCache } from "./localCache";

// Cierra la sesión y borra las listas guardadas en el dispositivo
export async function signOutAndClear() {
  // Si quedan cambios sin enviar no se borran: se enviarán al volver a entrar
  const synced = await Promise.race([
    waitForPendingWrites(db).then(() => true, () => false),
    new Promise((resolve) => setTimeout(() => resolve(false), 3000)),
  ]);

  await signOut(auth);
  clearLocalCache();

  if (synced) {
    try {
      await terminate(db);
      await clearIndexedDbPersistence(db);
    } catch (error) {
      console.error("No se pudo borrar la copia local:", error);
    }
  }
  // Recarga para volver a crear la conexión con Firestore
  window.location.replace("/");
}
