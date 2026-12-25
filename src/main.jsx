import { createRoot } from 'react-dom/client'
import ShopsList from './components/ShopsList.jsx';
import Login from './components/Login.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import {
    createBrowserRouter,
    RouterProvider,
  } from "react-router-dom";
import { ItemsList } from './components/ItemsList.jsx';
import './index.css';

const Layout = ({ children }) => (
  <div className="flex flex-col min-h-screen min-h-[100dvh]">{children}</div>
);

  const router = createBrowserRouter([
    {
      path: "/",
      element: <Login />,
    },
    {
      element: <RequireAuth />,
      children: [
        {
          path: "/shops",
          element: <ShopsList />,
        },
        {
          path: "/shops/:shopId",
          element: <ItemsList />,
        },
      ],
    },
  ]);
const root= createRoot(document.getElementById('root'));

root.render(
  <Layout>

<RouterProvider router={router} />
</Layout>
)
