const CACHE = 'hustree-static-v1';
const SUPABASE_BUNDLE = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.109.0/dist/umd/supabase.js';
const ASSETS = [
  '/', '/index.html', '/favicon.svg',
  '/css/account.css', '/css/auth.css', '/css/base.css', '/css/community.css',
  '/css/components.css', '/css/course.css', '/css/forms.css', '/css/home.css',
  '/css/node.css', '/css/personal-learning.css', '/css/pre-learning.css',
  '/css/responsive.css', '/css/team-b.css',
  '/js/config.js', '/js/main.js',
  '/js/app/admin-flow.js', '/js/app/app.js', '/js/app/auth-flow.js',
  '/js/app/community-flow.js', '/js/app/contribute-flow.js', '/js/app/dropzone-flow.js',
  '/js/app/events.js', '/js/app/focus-flow.js', '/js/app/map-edges.js',
  '/js/app/notice-flow.js', '/js/app/offline-flow.js', '/js/app/personal-notes-flow.js',
  '/js/app/pre-learning-flow.js', '/js/app/ranking-flow.js', '/js/app/render.js',
  '/js/app/route-flow.js', '/js/app/runtime.js', '/js/app/spaced-repetition-flow.js',
  '/js/app/study-flow.js', '/js/app/team-b-flow.js',
  '/js/core/catalog.js', '/js/core/concept-comparisons.js', '/js/core/focus.js',
  '/js/core/learning-path.js', '/js/core/materials.js', '/js/core/offline-store.js',
  '/js/core/personal-notes.js', '/js/core/pre-learning.js', '/js/core/ranks.js',
  '/js/core/simulations.js', '/js/core/spaced-repetition.js', '/js/core/store.js',
  '/js/core/study-plan.js', '/js/core/team-b-remote.js', '/js/core/team-b.js',
  '/js/core/vinh-analytics.js', '/js/core/vinh-compare.js', '/js/core/vinh-formulas.js',
  '/js/core/vinh-glossary.js', '/js/core/vinh-search.js',
  '/js/services/backend.js', '/js/services/sync.js',
  '/js/views/admin/course.js', '/js/views/admin/editor.js', '/js/views/admin/index.js',
  '/js/views/admin/specs.js', '/js/views/auth.js', '/js/views/brand.js',
  '/js/views/community.js', '/js/views/concept-comparisons.js', '/js/views/contribute.js',
  '/js/views/course/exams.js', '/js/views/course/index.js', '/js/views/course/lecturers.js',
  '/js/views/course/map.js', '/js/views/course/project.js', '/js/views/dropzone.js',
  '/js/views/focus.js', '/js/views/help.js', '/js/views/helpers.js', '/js/views/home.js',
  '/js/views/icons.js', '/js/views/materials.js', '/js/views/modal.js', '/js/views/node.js',
  '/js/views/offline-learning.js', '/js/views/personal-learning.js',
  '/js/views/personal-notes.js', '/js/views/pre-learning.js', '/js/views/profile.js',
  '/js/views/progress.js', '/js/views/questions.js', '/js/views/ranking.js',
  '/js/views/shell.js', '/js/views/simulations.js', '/js/views/spaced-repetition.js',
  '/js/views/study-plan.js', '/js/views/system.js', '/js/views/team-b.js',
  '/js/views/vinh-analytics.js', '/js/views/vinh-compare.js', '/js/views/vinh-formulas.js',
  '/js/views/vinh-glossary.js', '/js/views/vinh-search.js',
  SUPABASE_BUNDLE
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('hustree-static-') && key !== CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const externalStatic = url.href === SUPABASE_BUNDLE;
  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith(fetch(request).then(response => response).catch(async () => {
      const cached = await caches.match('/index.html');
      if (cached) return cached;
      throw new Error('Ứng dụng chưa có bản lưu để mở ngoại tuyến.');
    }));
    return;
  }
  const sameOriginAsset = url.origin === self.location.origin &&
    (url.pathname.startsWith('/css/') || url.pathname.startsWith('/js/') || url.pathname === '/favicon.svg');
  if (!sameOriginAsset && !externalStatic) return;
  if (/\/(auth|rest|storage|functions)\/v1(?:\/|$)/.test(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);
    const network = fetch(request).then(async response => {
      if (response.ok || response.type === 'opaque') await cache.put(request, response.clone());
      return response;
    });
    if (cached) {
      event.waitUntil(network.catch(() => cached));
      return cached;
    }
    return network;
  })());
});
