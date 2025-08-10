/* eslint-disable */
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// AG Grid Vue component type declarations
declare module 'ag-grid-vue3' {
  import { DefineComponent } from 'vue'
  export const AgGridVue: DefineComponent<any, any, any>
}

// AG Grid types
declare module 'ag-grid-community' {
  export * from 'ag-grid-community/dist/lib/main'
}

declare module 'ag-grid-enterprise' {
  export * from 'ag-grid-enterprise/dist/lib/main'
}
