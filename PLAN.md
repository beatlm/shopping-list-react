# Plan de mejoras: Shopping List Pro

Las fases van en orden de prioridad. Cada una se puede publicar por separado y deja la app funcionando.

| Fase | Objetivo | Depende de |
|---|---|---|
| 1. Seguridad y login | Que solo entren las personas autorizadas | – |
| 2. Rutas y despliegue | Que recargar y compartir enlaces funcione | 1 |
| 2b. Apertura rápida | Ver el listado de tiendas al instante, también con mala cobertura | 1 y 2 |
| 3. Modelo de datos | Borrados y duplicados fiables | 1 y 2 |
| 4. Limpieza | Menos peso y código más simple | – (mejor tras la 3) |
| 5. Funciones nuevas | Marcar como comprado, editar, modo sin conexión | 3 |

## Decisiones pendientes

- [x] **¿Quién puede entrar?** Dos personas, cada una con su cuenta. La sesión queda guardada en el dispositivo: la contraseña se pide una sola vez.
- [x] **¿Qué se ve al abrir la app?** Siempre el listado de tiendas, nunca la última tienda usada.
- [x] **¿Dónde se publica la app?** En Netlify.
- [ ] **¿Quién llama a las funciones `addProduct` y `addProductToShop`?** Habrá que añadir el token en cada atajo o automatización que las use.

## Fase 1. Seguridad y login

**Login** (`src/components/Login.jsx`)
- [x] Quitar los `console.log` del email y la contraseña.
- [x] Usar el `auth` de `src/firebase.ts` y borrar la configuración duplicada.
- [x] Navegar a `/shops` solo cuando Firebase confirme el acceso.
- [x] Mostrar un mensaje si falla y desactivar el botón mientras carga.

**Sesión**
- [x] Entrar directamente en `/shops` si el dispositivo ya tiene sesión.
- [x] Crear un componente `RequireAuth` que proteja `/shops` y las páginas de cada tienda.
- [x] Obtener el usuario de Firebase Auth en vez de `location.state`.
- [ ] Poner el `displayName` en cada cuenta y quitar los nombres "Bea" y "Rover" fijos de `src/utils/userName.js` (el código ya usa `displayName` si existe).
- [x] Añadir un botón para cerrar sesión.

**Reglas de Firestore**
- [ ] Revisar las reglas actuales en la consola de Firebase.
- [ ] Permitir el acceso solo a los UID autorizados. Exigir únicamente una sesión iniciada no basta si el registro está abierto: cualquiera podría crearse una cuenta.
- [ ] Guardar las reglas en el repo (`firestore.rules`).

**Funciones de Netlify**
- [ ] Exigir un token secreto en una cabecera, guardado como variable de entorno.
- [ ] Devolver errores genéricos en lugar de `err.message`.
- [ ] Actualizar los atajos que las llamen a la vez que se publica el cambio.

**Lista cuando:**
- Una contraseña incorrecta muestra un error y no deja entrar.
- Abrir `/shops` sin sesión lleva al login.
- Una lectura de Firestore sin autorización se rechaza.
- Una llamada a las funciones sin token devuelve 401.

## Fase 2. Rutas y despliegue

- [x] Añadir a `netlify.toml` la redirección de `/*` a `/index.html` con estado 200.
- [x] Cambiar `base: './'` por `base: '/'` en `vite.config.js`.
- [ ] Usar el id de la tienda en la URL en lugar del nombre.
- [ ] Leer ese id con `useParams` y cargar la tienda desde Firestore.
- [x] Mover `useNavigate` antes del `return` condicional en `ItemsList.jsx`.
- [ ] Mostrar una pantalla clara si la tienda no existe.
- [ ] Quitar los scripts de GitHub Pages (`predeploy` y `deploy`).

**Lista cuando:** se puede recargar la página de una tienda, o abrir su enlace en otro dispositivo con sesión iniciada, y se ve correctamente.

## Fase 2b. Apertura rápida

- [x] Activar la caché persistente de Firestore para mostrar al instante los últimos datos guardados.
- [x] Convertir la app en PWA instalable, con sus archivos ya descargados.
- [x] Adelantar de la fase 4 la retirada de Materialize y de los scripts por CDN.
- [x] Mostrar una copia local del listado mientras Firebase valida la sesión.
- [x] Guardar los cambios hechos sin conexión y enviarlos al recuperarla.
- [x] Borrar cada producto con `arrayRemove`, sin reescribir la lista entera.
- [ ] Probarlo en los dos móviles, con la app instalada y en modo avión.

**Lista cuando:** con la app instalada y en modo avión, al tocar el icono aparece el listado de tiendas.

## Fase 3. Modelo de datos

Ahora los productos son una lista dentro de cada tienda. Pasarían a ser documentos propios:

```text
shops/{shopId}
  name, owner, image

shops/{shopId}/products/{productId}
  name, quantity, unit, purchased, addedBy, createdAt
```

**Código**
- [ ] Añadir, borrar y editar productos por id, con una sola escritura.
- [ ] Usar el id como `key` en la lista, en lugar del índice.
- [ ] Si el producto ya existe, sumar la cantidad en vez de duplicarlo.
- [ ] Calcular el número de productos por tienda con una consulta `collectionGroup` y añadir la regla que necesita.
- [ ] Al borrar una tienda, borrar también sus productos: Firestore no lo hace solo.
- [ ] Adaptar las dos funciones de Netlify al nuevo formato y unificar su código común.
- [ ] Ampliar las reglas de Firestore a los productos.

**Migración**
1. [ ] Exportar una copia de seguridad de `shops`.
2. [ ] Preparar un script que se pueda repetir sin crear duplicados y probarlo en el emulador de Firebase.
3. [ ] Migrar en un momento sin uso y publicar enseguida la nueva versión de la app, las funciones y las reglas.
4. [ ] Comprobar que coincide el número de productos de cada tienda.
5. [ ] Conservar el campo `products` antiguo unos días, por si hay que volver atrás, y después eliminarlo.

**Lista cuando:** dos personas pueden añadir y borrar a la vez sin perder nada, y borrar un producto no afecta a otro con el mismo nombre.

## Fase 4. Limpieza

- [x] Sustituir las clases de Materialize (`collection`, `row`, `col`, `flow-text`) por Tailwind y retirar la librería de `index.html`, `vite.config.js`, `package.json`, `src/css` y `src/js`.
- [x] Quitar los scripts de Firebase por CDN de `index.html`.
- [ ] Borrar `src/environments` y los archivos `._*.png`.
- [ ] Desinstalar `install` y `npm`.
- [x] Corregir las clases que no existen: `text-gray-1200`, `text-white-600` y `sm:text-l`.
- [ ] Poner `lang="es"`, quitar la etiqueta `viewport` repetida y unificar la versión (aparecen v3.0 y v4.0).
- [ ] Mostrar los errores de Firestore en pantalla y quitar los `console.log`.
- [ ] Configurar ESLint para las funciones de Node y corregir los errores restantes.
- [ ] Completar el README: instalación, variables de entorno y despliegue.

**Lista cuando:** `npm run lint` no da errores, `npm run build` funciona y las pantallas se ven bien en el móvil sin Materialize.

## Fase 5. Funciones nuevas

En orden de utilidad:

1. [ ] **Marcar como comprado:** tachar el producto, moverlo al final y poder vaciar los comprados.
2. [ ] **Editar** nombre y unidad. La cantidad ya se cambia con − y +, o escribiéndola.
3. [x] **Deshacer** un borrado durante unos segundos.
4. [ ] **Sugerencias** de productos habituales.
5. [ ] **Categorías** o pasillos.

**Lista cuando:** en modo avión se puede abrir una lista ya visitada y marcar productos, y los cambios se sincronizan al recuperar la conexión.

### Usabilidad y estética

- [x] Barra fija abajo para añadir productos seguidos.
- [x] Aviso de productos repetidos, con opción de sumar la cantidad.
- [x] Aviso de "Sin conexión" y de cambios pendientes de enviar.
- [x] Cabecera compacta, un solo color principal y acciones de borrar en menús ⋯.
- [x] Modo oscuro automático.

## Pruebas

- [ ] Añadir Vitest y React Testing Library en la fase 1, empezando por el login y las rutas protegidas.
- [ ] Probar las reglas de Firestore con el emulador en las fases 1 y 3.
- [ ] Antes de publicar cada fase, ejecutar lint, build y pruebas, y repasar la app en el móvil.

## Siguiente paso

Revisar las reglas de Firestore y limitarlas a las dos cuentas (fase 1). Después, publicar y probar la apertura rápida en los dos móviles (fase 2b).
