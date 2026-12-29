# AC-035: Rutas, build y retirada del embudo React

## AC-035-37 — `vercel.json` sirve las páginas estáticas con clean URLs
Given `vercel.json`
Then declara `"cleanUrls": true` y `"trailingSlash": false`
And conserva las cabeceras actuales y las reescrituras de `/api/*`
And no declara `crons`
And redirige `/result` a `/resultado` sin permanencia

## AC-035-38 — El build emite las tres páginas
Given `vite.config.ts` con las entradas `index.html`, `quiz.html`, `resultado.html` y `gracias.html`
When se ejecuta `npm run build`
Then `dist/index.html`, `dist/quiz.html`, `dist/resultado.html` y `dist/gracias.html` existen
And `dist/quiz.html` incluye el título que empieza por «Descubre»

## AC-035-39 — Las rutas locales coinciden con producción
Given `resolveFunnelRoute(pathname)` de `src/funnel/routes.ts`
Then `/quiz` y `/quiz/` devuelven `/quiz.html`
And `/resultado`, `/resultado/`, `/result` y `/result/` devuelven `/resultado.html`
And `/gracias` y `/gracias/` devuelven `/gracias.html`
And `/`, `/privacidad`, `/legal`, `/login` y `/booking/success` devuelven `null`
And el servidor de desarrollo y el de preview sirven esas rutas con el HTML correspondiente

## AC-035-40 — La SPA deja de renderizar el embudo antiguo
Given `src/App.tsx`
Then no importa ni renderiza `Quiz` ni `Resultado`
And con la ruta `/quiz` o `/resultado` la SPA renderiza la landing
And `/`, `/privacidad`, `/legal`, `/login` y `/booking/*` se comportan igual que antes
And `src/pages/routing.ts` sigue exportando sus funciones
And la prueba `AC-030-23` de `AC-030-05-routing-ctas.test.ts` afirma que el embudo antiguo ya no se renderiza, conservando su ID y el resto del archivo

## AC-035-41 — README y llamadas a la acción
Given `README.md`
Then la tabla de rutas incluye `/quiz`, `/resultado` y `/gracias`
And indica que `anteriores/` no se publica y cómo ver las páginas en local
And las llamadas a la acción de la landing siguen apuntando a `/quiz`
