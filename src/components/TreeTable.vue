<template>
  <div class="tree-container" style="height: 600px">
    <ag-grid-vue
      :rowData="rowData"
      :columnDefs="columnDefs"
      :getRowId="getRowId"
      :treeData="true"
      :treeDataParentIdField="'parent'"
      :theme="themeAlpine"
      :autoGroupColumnDef="autoGroupColumnDef"
      style="height: 500px"
      @gridReady="onGridReady"
    />
  </div>
</template>

<script setup lang="ts">
import { AgGridVue } from 'ag-grid-vue3'
import { TreeStore, type TreeItem } from '@/classes/TreeStore'
import {
  AutoGroupColumnDef,
  ColDef,
  GetRowIdParams,
  GridReadyEvent,
  ValueGetterParams,
  themeAlpine,
} from 'ag-grid-community'

const initialItems: TreeItem[] = [
  { id: 1, parent: null, label: 'Айтем 1' },
  { id: '91064cee', parent: 1, label: 'Айтем 2' },
  { id: 3, parent: 1, label: 'Айтем 3' },
  { id: 4, parent: '91064cee', label: 'Айтем 4' },
  { id: 5, parent: '91064cee', label: 'Айтем 5' },
  { id: 6, parent: '91064cee', label: 'Айтем 6' },
  { id: 7, parent: 4, label: 'Айтем 7' },
  { id: 8, parent: 4, label: 'Айтем 8' },
]

const treeStore = new TreeStore(initialItems)
const rowData: TreeItem[] = treeStore.getAll()

const columnDefs: ColDef[] = [
  {
    headerName: '№ п/п',
    valueGetter: (params: ValueGetterParams) => {
      const node = params.node
      return node ? node.rowIndex! + 1 : '-'
    },
    width: 160,
  },
  { field: 'id', headerName: 'ID', flex: 1, cellDataType: 'text' },
]

const autoGroupColumnDef: AutoGroupColumnDef = {
  headerName: 'Категория',
  valueGetter: (params: ValueGetterParams) => {
    const node = params.node
    return node && node.group ? 'Группа' : 'Элемент'
  },
  flex: 1,
  cellRendererParams: {
    suppressCount: true,
  },
}

const getRowId = (params: GetRowIdParams) => {
  return String(params.data.id)
}

const onGridReady = (params: GridReadyEvent) => {
  params.api.moveColumns(['ag-Grid-AutoColumn'], 1)
}
</script>

<style scoped>
.tree-container {
  padding: 1rem;
}
</style>
