export type ID = string | number

export interface TreeItem {
  id: ID
  parent: ID | null
  [key: string]: unknown // для произвольных полей
}

export class TreeStore {
  private idsToItems: Map<ID, TreeItem>
  private childrenIds: Map<ID, ID[]>
  private allItems: TreeItem[]

  constructor(items: TreeItem[]) {
    this.idsToItems = new Map()
    this.childrenIds = new Map()
    this.allItems = []

    items.forEach((item) => this.addItem(item))
  }

  getAll(): TreeItem[] {
    return this.allItems
  }

  getItem(id: ID): TreeItem | undefined {
    return this.idsToItems.get(id)
  }

  getChildren(id: ID): TreeItem[] {
    const childrenIds = this.childrenIds.get(id) || []
    return childrenIds
      .map((childrenId) => this.idsToItems.get(childrenId))
      .filter((item) => item !== undefined)
  }

  getAllChildren(id: ID): TreeItem[] {
    const allChildren: TreeItem[] = []
    const stack: ID[] = [...(this.childrenIds.get(id) || [])]

    while (stack.length) {
      const currentId = stack.shift() as ID
      const item = this.idsToItems.get(currentId)

      if (item) {
        allChildren.push(item)
        const grandchildren = this.childrenIds.get(currentId) || []
        stack.push(...grandchildren)
      }
    }
    return allChildren
  }

  getAllParents(id: ID): TreeItem[] {
    const allParents: TreeItem[] = []
    let currentId: ID | null = id

    while (currentId != null) {
      const item = this.idsToItems.get(currentId)
      if (!item) break

      allParents.push(item)
      currentId = item.parent
    }

    return allParents
  }

  addItem(item: TreeItem): void {
    if (this.idsToItems.has(item.id)) return

    this.idsToItems.set(item.id, item)
    this.allItems.push(item)

    if (item.parent) {
      if (!this.childrenIds.has(item.parent)) {
        this.childrenIds.set(item.parent, [])
      }

      this.childrenIds.get(item.parent)!.push(item.id)
    }
  }

  removeItem(id: ID): void {
    const descendants = this.getAllChildren(id)
    const idsToRemove = [id, ...descendants.map((descendant) => descendant.id)]

    idsToRemove.forEach((idToRemove) => {
      const item = this.idsToItems.get(id)

      if (!item) return

      if (item.parent !== null) {
        const siblings = this.childrenIds.get(item.parent)

        if (siblings) {
          const idx = siblings.indexOf(id)
          if (idx !== -1) siblings.splice(idx, 1)
          if (siblings.length === 0) this.childrenIds.delete(item.parent)
        }
      }

      this.idsToItems.delete(id)
      const idx = this.allItems.findIndex((i) => i.id === id)
      if (idx !== -1) this.allItems.splice(idx, 1)

      this.childrenIds.delete(idToRemove)
    })
  }

  updateItem(updated: TreeItem): void {
    const existing = this.idsToItems.get(updated.id)

    if (!existing) return

    const oldParent = existing.parent
    const newParent = updated.parent

    if (oldParent !== newParent) {
      if (oldParent != null) {
        const oldSiblings = this.childrenIds.get(oldParent)
        if (oldSiblings) {
          const idx = oldSiblings.indexOf(updated.id)
          if (idx !== -1) oldSiblings.splice(idx, 1)
          if (oldSiblings.length === 0) this.childrenIds.delete(oldParent)
        }
      }

      if (newParent != null) {
        if (!this.childrenIds.has(newParent)) {
          this.childrenIds.set(newParent, [])
        }
        this.childrenIds.get(newParent)!.push(updated.id)
      }
    }

    Object.assign(existing, updated)
  }
}
