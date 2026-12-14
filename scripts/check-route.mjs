import { createRouter, createMemoryHistory } from 'vue-router'
import { readFileSync } from 'fs'

// Minimal: parse isn't easy; use dynamic import from vite
const { asyncRoutes } = await import('../src/router/routes/asyncRoutes.ts')
const { staticRoutes } = await import('../src/router/routes/staticRoutes.ts')

const router = createRouter({
  history: createMemoryHistory(),
  routes: [...staticRoutes, ...asyncRoutes]
})

for (const path of [
  '/new-crm/workbench/case-library',
  '/new-crm/workbench/case-library/create',
  '/new-crm/workbench/customer-360/detail/1'
]) {
  const r = router.resolve(path)
  console.log(path, '->', r.name, r.matched.map((m) => m.name || m.path))
}

console.log(
  'has create route',
  router.hasRoute('NewCrm_sales-enablement_case-library_create')
)
