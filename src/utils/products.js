const normalize = (name) => name.trim().replace(/\s+/g, " ").toLowerCase();

export const isSameName = (a, b) => normalize(a) === normalize(b);

// Los productos no tienen id: se identifican por nombre y quién lo añadió
export const productKey = (product) => `${product.name}|${product.addedBy}`;

// Al cambiar una cantidad, Firestore mueve el producto al final de la lista.
// Esto recuerda la posición de cada uno para que no salte mientras se usa.
export function createStableOrder() {
  const positions = new Map();
  let next = 0;

  return {
    sort(products) {
      products.forEach((product) => {
        const key = productKey(product);
        if (!positions.has(key)) positions.set(key, next++);
      });
      return [...products].sort(
        (a, b) => positions.get(productKey(a)) - positions.get(productKey(b))
      );
    },
    forget(product) {
      positions.delete(productKey(product));
    },
  };
}
