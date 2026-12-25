import { useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { getCachedShops, saveShops } from "../utils/localCache";
import { signOutAndClear } from "../utils/signOut";
import { getLoggedUserName } from "../utils/userName";
import Header from "./Header";
import Loading from "./Loading";
import Menu from "./Menu";
import { CloseIcon, PlusIcon } from "./icons";
import { useEffect, useState } from "react";

import {
  addDoc,
  collection,
  onSnapshot,
  deleteDoc,
  doc,
} from "firebase/firestore";

const countLabel = (count) => {
  if (count === 0) return "Sin productos";
  return count === 1 ? "1 producto" : `${count} productos`;
};

export function ShopsList() {
  const navigate = useNavigate();
  const loggedUser = getLoggedUserName();

  const [shopsList, setShops] = useState(getCachedShops);
  const [loading, setLoading] = useState(shopsList.length === 0);
  const [pending, setPending] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newShopName, setNewShopName] = useState("");

  useEffect(() => {
    let hasData = false;

    const unsubscribe = onSnapshot(
      collection(db, "shops"),
      { includeMetadataChanges: true },
      (snapshot) => {
        setLoading(false);
        setPending(snapshot.metadata.hasPendingWrites);

        // Sin conexión, Firestore puede responder vacío antes de tener datos:
        // en ese caso se mantiene la copia que ya está en pantalla
        if (!hasData && snapshot.empty && snapshot.metadata.fromCache) return;
        hasData = true;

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
    navigate(`/shops/${encodeURIComponent(shop.name)}`, { state: { shop: { id: shop.id, name: shop.name } } });
  };


  const handleSignOut = () => {
    if (window.confirm("¿Cerrar sesión en este dispositivo?")) signOutAndClear();
  };

  const closeForm = () => {
    setCreating(false);
    setNewShopName("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newShopName.trim()) return;

    // No se espera al servidor: sin conexión, Firestore lo guarda y lo envía después
    addDoc(collection(db, "shops"), {
      name: newShopName.trim(),
      owner: loggedUser,
      image: "",
      products: [],
    }).catch((error) => {
      console.error("Error adding shop:", error);
      alert("No se ha podido crear la tienda.");
    });
    closeForm();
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
    <>
      <Header title="Mis tiendas" pending={pending}>
        <Menu
          label="Más opciones"
          options={[{ label: `Cerrar sesión (${loggedUser})`, onSelect: handleSignOut }]}
        />
      </Header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-1 pb-6">
        {shopsList.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-5xl mb-4">🛒</div>
            <p className="text-xl font-semibold mb-1">No tienes tiendas aún</p>
            <p className="muted text-[15px]">Crea la primera abajo</p>
          </div>
        ) : (
          <ul className="card inset-list">
            {shopsList.map((shop) => (
              <li key={shop.id} className="flex items-center pr-1">
                <button
                  type="button"
                  onClick={() => handleShopClick(shop)}
                  className="flex-1 min-w-0 pl-4 py-2.5 text-left active:opacity-40 transition-opacity"
                >
                  <span className="block truncate">{shop.name}</span>
                  <span className="block muted text-[15px]">{countLabel(shop.products.length)}</span>
                </button>
                <Menu
                  label={`Opciones de ${shop.name}`}
                  options={[
                    {
                      label: "Eliminar tienda",
                      onSelect: () => handleDeleteShop(shop.id, shop.name),
                      danger: true,
                    },
                  ]}
                />
              </li>
            ))}
          </ul>
        )}
      </main>

      {creating ? (
        <div className="bottom-bar translucent">
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto flex items-center gap-2">
            <button type="button" onClick={closeForm} className="icon-button" aria-label="Cancelar">
              <CloseIcon />
            </button>
            <input
              id="new-shop"
              type="text"
              autoFocus
              autoComplete="off"
              enterKeyHint="done"
              value={newShopName}
              onChange={(e) => setNewShopName(e.target.value)}
              className="text-field flex-1 h-11"
              placeholder="Nombre de la tienda"
              aria-label="Nombre de la tienda"
            />
            <button type="submit" className="primary-button px-4 h-11">
              Crear
            </button>
          </form>
        </div>
      ) : (
        <div className="bottom-bar translucent">
          <div className="max-w-2xl mx-auto">
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="flex items-center gap-1 h-11 font-semibold text-tint active:opacity-40 transition-opacity"
            >
              <PlusIcon />
              Nueva tienda
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default ShopsList;
