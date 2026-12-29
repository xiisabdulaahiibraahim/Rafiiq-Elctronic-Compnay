import { Navigate, Outlet, createBrowserRouter } from 'react-router-dom';
import HomePage from './pages/public/HomePage.jsx';
import NotFoundPage from './pages/public/NotFoundPage.jsx';
import ErrorPage from './pages/public/ErrorPage.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SECTION_PAGES, LIST_PAGES } from './pages/admin/pages.js';

// The dashboard is a separate download, so visitors to the public site never load it.
const page = (load, props) => async () => {
  const { default: Page } = await load();
  // The key gives every section its own fresh form.
  return { element: <Page key={props?.config.path} {...props} /> };
};

const Loading = () => (
  <p className="grid min-h-screen place-items-center text-maroon" role="status">
    Loading…
  </p>
);

export const router = createBrowserRouter([
  {
    errorElement: <ErrorPage />,
    hydrateFallbackElement: <Loading />,
    children: [
      { path: '/', element: <HomePage /> },
      {
        element: (
          <AuthProvider>
            <Outlet />
          </AuthProvider>
        ),
        children: [
          { path: 'login', lazy: page(() => import('./pages/auth/LoginPage.jsx')) },
          {
            path: 'admin',
            lazy: page(() => import('./components/admin/AdminLayout.jsx')),
            children: [
              { index: true, element: <Navigate to="overview" replace /> },
              { path: 'overview', lazy: page(() => import('./pages/admin/OverviewPage.jsx')) },
              { path: 'messages', lazy: page(() => import('./pages/admin/MessagesPage.jsx')) },
              { path: 'account', lazy: page(() => import('./pages/admin/AccountPage.jsx')) },
              ...SECTION_PAGES.map((config) => ({
                path: config.path,
                lazy: page(() => import('./pages/admin/SectionPage.jsx'), { config }),
              })),
              ...LIST_PAGES.map((config) => ({
                path: config.path,
                lazy: page(() => import('./pages/admin/ListPage.jsx'), { config }),
              })),
              { path: '*', element: <Navigate to="/admin/overview" replace /> },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
