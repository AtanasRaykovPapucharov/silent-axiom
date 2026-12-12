const routes = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', name: 'menu', component: () => import('@/pages/MenuPage.vue') },
      { path: 'game', name: 'game', component: () => import('@/pages/GamePage.vue') },
      { path: 'codex', name: 'codex', component: () => import('@/pages/CodexPage.vue') },
      { path: 'settings', name: 'settings', component: () => import('@/pages/SettingsPage.vue') },
      { path: 'ending', name: 'ending', component: () => import('@/pages/EndingPage.vue') }
    ]
  },
  { path: '/:catchAll(.*)*', redirect: '/' }
]

export default routes
