const Routes = {
  "/": { loader: () => import('../components/Home') },
  about: { path: '/about', loader: () => import('../components/About') },
  articles: { path: '/articles', loader: () => import('../components/Home') },
  fallback: { loader: () => import('../components/Home') }
};

export default Routes;