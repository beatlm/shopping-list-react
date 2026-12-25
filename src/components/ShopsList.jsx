import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { getCachedShops, saveShops } from "../utils/localCache";
import { signOutAndClear } from "../utils/signOut";
import { getLoggedUserName } from "../utils/userName";
import Loading from "./Loading";
import { useEffect, useState } from "react";

import {
  addDoc,
  collection,
  onSnapshot,
  deleteDoc,
  doc,
} from "firebase/firestore";

export function ShopsList() {
  const navigate = useNavigate();
  const loggedUser = getLoggedUserName();

  const [shopsList, setShops] = useState(getCachedShops);
  const [loading, setLoading] = useState(shopsList.length === 0);
  const [newShopName, setNewShopName] = useState("");

 


  useEffect(() => {
    let firstSnapshot = true;

    const unsubscribe = onSnapshot(
      collection(db, "shops"),
      (snapshot) => {
        const isFirst = firstSnapshot;
        firstSnapshot = false;
        setLoading(false);

        // Sin conexión, Firestore puede responder vacío antes de tener datos:
        // en ese caso se mantiene la copia que ya está en pantalla
        if (isFirst && snapshot.empty && snapshot.metadata.fromCache) return;

        const updatedShops = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            name: data.name || "",
            products: Array.isArray(data.products) ? data.products : [],
          };
        });
        setShops(updatedShops);
        saveShops(updatedShops);
      },
      (error) => {
        console.error("Error fetching shops:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleShopClick = (shop) => {
    navigate(`/shops/${shop.name}`, { state: { shop: { id: shop.id, name: shop.name } } });
  };


  const handleSignOut = () => {
    if (window.confirm("¿Cerrar sesión en este dispositivo?")) signOutAndClear();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newShopName.trim()) return;

    // No se espera al servidor: sin conexión, Firestore lo guarda y lo envía después
    addDoc(collection(db, "shops"), {
      name: newShopName,
      owner: loggedUser,
      image: "",
      products: [],
    }).catch((error) => {
      console.error("Error adding shop:", error);
      alert("No se ha podido crear la tienda.");
    });
    setNewShopName("");
  };

  const handleDeleteShop = (shopId, shopName) => {
    if (!window.confirm(`¿Estás seguro que quieres eliminar la tienda "${shopName}"?`)) {
      return;
    }

    deleteDoc(doc(db, "shops", shopId)).catch((error) => {
      console.error("Error deleting shop:", error);
      alert("No se ha podido eliminar la tienda.");
    });
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl text-center font-bold text-gray-800 mb-2">Mis Tiendas</h1>
      </div>

      {shopsList.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl shadow-soft">
          <div className="text-5xl mb-4">🛒</div>
          <p className="text-gray-600 text-lg mb-4">No tienes tiendas aún</p>
          <p className="text-gray-400 text-sm">Crea una para comenzar</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-soft overflow-hidden mb-8">
          <ul className="divide-y divide-gray-100">
            {shopsList.map((shop) => (
              <li
                key={shop.id}
                onClick={() => handleShopClick(shop)}
                className="flex items-center gap-4 px-4 py-3 sm:px-6 hover:bg-gray-50 cursor-pointer transition-colors duration-200"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-xl sm:text-2xl text-gray-800 truncate">{shop.name}</p>
                </div>
                <div>
                  <span className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg px-3 py-2 text-lg font-bold text-blue-600">
                    {shop.products.length}
                  </span>
                </div>
                <div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteShop(shop.id, shop.name);
                    }}
                    className="px-4 py-2 rounded-lg font-semibold text-white text-sm bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 active:scale-95 transition-all"
                    title="Eliminar tienda"
                    aria-label={`Eliminar tienda ${shop.name}`}
                  >
                    🗑️
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-soft p-6 md:p-8 mt-8">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Crear nueva tienda</h2>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <input
              id="new-shop"
              type="text"
              value={newShopName}
              onChange={(e) => setNewShopName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 focus:outline-none transition-colors bg-gray-50 placeholder-gray-400"
              placeholder="Nombre de la tienda (ej: Supermercado, Farmacia)"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-lg font-semibold text-white text-base bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 active:scale-95 transition-all shadow-medium hover:shadow-lg whitespace-nowrap"
          >
            + Añadir Tienda
          </button>
        </form>
      </div>

      <div className="text-center mt-8">
        <button
          type="button"
          onClick={handleSignOut}
          className="text-sm text-gray-500 hover:text-gray-700 underline"
        >
          Cerrar sesión ({loggedUser})
        </button>
      </div>
    </div>
  );
}

export default ShopsList;
