// Copia local de la sesión y las tiendas. Permite pintar la pantalla al instante,
// sin esperar a que Firebase valide la sesión por internet.
const SESSION_KEY = "shoppinglist.session";
const SHOPS_KEY = "shoppinglist.shops";

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sin espacio o almacenamiento bloqueado: la app funciona igual, sin copia
  }
}

export const getCachedSession = () => read(SESSION_KEY);
export const saveSession = (name) => write(SESSION_KEY, { name });

export const getCachedShops = () => read(SHOPS_KEY) || [];
export const saveShops = (shops) => write(SHOPS_KEY, shops);

export const getCachedProducts = (shopId) =>
  getCachedShops().find((shop) => shop.id === shopId)?.products || [];

export const saveProducts = (shopId, products) =>
  saveShops(
    getCachedShops().map((shop) =>
      shop.id === shopId ? { ...shop, products } : shop
    )
  );

export function clearLocalCache() {
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SHOPS_KEY);
  } catch {
    // Almacenamiento bloqueado: no hay nada que borrar
  }
}
