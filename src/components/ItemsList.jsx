import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  arrayRemove,
  arrayUnion,
  doc,
  onSnapshot,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase";
import { getCachedProducts, saveProducts } from "../utils/localCache";
import { createStableOrder, isSameName, productKey } from "../utils/products";
import { getLoggedUserName } from "../utils/userName";
import Header from "./Header";
import Item from "./Item";
import Menu from "./Menu";
import QuantityStepper from "./QuantityStepper";
import Toast from "./Toast";
import { PlusIcon, ShareIcon } from "./icons";

export function ItemsList() {
  const location = useLocation();
  const { shop } = location.state || {};
  const navigate = useNavigate();
  const loggedUser = getLoggedUserName();

  const [order] = useState(createStableOrder);
  const [products, setProducts] = useState(() => order.sort(getCachedProducts(shop?.id)));
  const [pending, setPending] = useState(false);
  const [newName, setNewName] = useState("");
  const [newQuantity, setNewQuantity] = useState(1);
  const [duplicate, setDuplicate] = useState(null);
  const [toast, setToast] = useState(null);
  const nameInput = useRef(null);
  // Versiones de cada producto ya sustituidas, para no dejar restos al pulsar rápido
  const oldVersions = useRef(new Map());

  const closeToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!shop?.id) return;

    return onSnapshot(
      doc(db, "shops", shop.id),
      { includeMetadataChanges: true },
      (snapshot) => {
        setPending(snapshot.metadata.hasPendingWrites);
        if (!snapshot.exists()) return;
        const updatedProducts = snapshot.data().products || [];
        setProducts(order.sort(updatedProducts));
        saveProducts(shop.id, updatedProducts);
      },
      (error) => {
        console.error("Error fetching products:", error);
      }
    );
  }, [shop?.id, order]);

  if (!shop) {
    return <Navigate to="/shops" replace />;
  }

  const shopRef = doc(db, "shops", shop.id);

  // No se espera al servidor: sin conexión, Firestore guarda el cambio, lo muestra
  // en pantalla y lo envía al recuperar la cobertura
  const notifyError = (promise, message) => {
    promise.catch((error) => {
      console.error(message, error);
      alert(message);
    });
  };

  const addProducts = (...items) =>
    notifyError(
      updateDoc(shopRef, { products: arrayUnion(...items) }),
      "No se ha podido añadir el producto."
    );

  // El producto y sus versiones anteriores, salvo las que sean otro producto de la lista
  const versionsOf = (product) => [
    product,
    ...(oldVersions.current.get(productKey(product)) || []).filter(
      (old) =>
        !products.some(
          (p) => productKey(p) === productKey(old) && p.quantity === old.quantity
        )
    ),
  ];

  const changeQuantity = (product, quantity) => {
    const updated = { ...product, quantity };
    const replaced = versionsOf(product).filter((old) => old.quantity !== quantity);
    oldVersions.current.set(productKey(product), replaced);

    // Dos operaciones atómicas en vez de reescribir la lista entera, para no pisar
    // lo que cambie a la vez la otra persona
    const batch = writeBatch(db);
    batch.update(shopRef, { products: arrayRemove(...replaced) });
    batch.update(shopRef, { products: arrayUnion(updated) });
    notifyError(batch.commit(), "No se ha podido cambiar la cantidad.");
    setProducts(products.map((p) => (p === product ? updated : p)));
  };

  const resetForm = () => {
    setNewName("");
    setNewQuantity(1);
    setDuplicate(null);
    nameInput.current?.focus();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;

    const existing = products.find((product) => isSameName(product.name, name));
    if (existing) {
      setDuplicate(existing);
      return;
    }

    const product = { addedBy: loggedUser, name, quantity: newQuantity, priority: 1 };
    order.forget(product);
    oldVersions.current.delete(productKey(product));
    addProducts(product);
    resetForm();
  };

  const handleAddToExisting = () => {
    // Se busca de nuevo por si ha cambiado mientras se preguntaba
    const existing = products.find((product) => isSameName(product.name, duplicate.name));
    if (existing) changeQuantity(existing, (Number(existing.quantity) || 1) + newQuantity);
    else addProducts({ ...duplicate, quantity: newQuantity });
    resetForm();
  };

  const removeProducts = (removed, message) => {
    notifyError(
      updateDoc(shopRef, { products: arrayRemove(...removed.flatMap(versionsOf)) }),
      "No se ha podido borrar."
    );
    setToast({
      id: Date.now(),
      message,
      onUndo: () => {
        addProducts(...removed);
        closeToast();
      },
    });
  };

  const handleDeleteAll = () => {
    if (!window.confirm("¿Estás seguro que quieres borrar todos los productos?")) return;
    removeProducts(products, "Lista vaciada");
  };

  const handleShareWhatsApp = () => {
    const text = products.map((p) => `${p.quantity} ${p.name}`).join(", ");
    // Copia de cortesía: si el navegador no la permite, se comparte igualmente
    navigator.clipboard?.writeText(text).catch(() => {});
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  const handleBack = () => {
    if (location.key === "default") navigate("/shops", { replace: true });
    else navigate(-1);
  };

  // Clave estable aunque cambie la cantidad; el contador distingue nombres repetidos
  const seen = {};
  const rows = products.map((product) => {
    const key = productKey(product);
    seen[key] = (seen[key] || 0) + 1;
    return { product, key: `${key}|${seen[key]}` };
  });

  return (
    <>
      <Header title={shop.name} onBack={handleBack} pending={pending}>
        {products.length > 0 && (
          <>
            <button
              type="button"
              onClick={handleShareWhatsApp}
              className="icon-button"
              aria-label="Compartir en WhatsApp"
            >
              <ShareIcon />
            </button>
            <Menu
              label="Más opciones"
              options={[{ label: "Borrar todos", onSelect: handleDeleteAll, danger: true }]}
            />
          </>
        )}
      </Header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-1 pb-6">
        {products.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-5xl mb-4">📝</div>
            <p className="text-xl font-semibold mb-1">No hay productos aún</p>
            <p className="muted text-[15px]">Añade el primero abajo</p>
          </div>
        ) : (
          <ul className="card inset-list">
            {rows.map(({ product, key }) => (
              <Item
                key={key}
                name={product.name}
                quantity={product.quantity}
                creationUser={product.addedBy}
                onQuantityChange={(quantity) => changeQuantity(product, quantity)}
                onDelete={() => removeProducts([product], `${product.name} borrado`)}
              />
            ))}
          </ul>
        )}
      </main>

      <div className="bottom-bar translucent">
        <div className="max-w-2xl mx-auto">
          {toast && (
            <Toast key={toast.id} message={toast.message} onUndo={toast.onUndo} onClose={closeToast} />
          )}
          {duplicate && (
            <div role="alert" className="flex items-center gap-2 mb-2">
              <p className="flex-1 min-w-0">
                Ya tienes {duplicate.name}. ¿Sumo {newQuantity}?
              </p>
              <button type="button" onClick={() => setDuplicate(null)} className="px-3 h-11 muted">
                No
              </button>
              <button type="button" onClick={handleAddToExisting} className="primary-button px-4 h-11">
                Sumar
              </button>
            </div>
          )}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              ref={nameInput}
              id="new_product"
              type="text"
              autoComplete="off"
              enterKeyHint="done"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                setDuplicate(null);
              }}
              className="text-field flex-1 h-11"
              placeholder="Añadir producto"
              aria-label="Nombre del producto"
            />
            <QuantityStepper value={newQuantity} onChange={setNewQuantity} label="producto nuevo" live />
            <button
              type="submit"
              onMouseDown={(e) => e.preventDefault()}
              className="primary-button w-11 h-11"
              aria-label="Añadir producto"
            >
              <PlusIcon />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default ItemsList;
