import { TreeStore, type TreeItem } from '../TreeStore'
import { describe, beforeEach, test, expect } from 'vitest'

const sampleItems: TreeItem[] = [
  { id: 1, parent: null, testLabel: 'Test 1' },
  { id: 2, parent: 1, testLabel: 'Test 2' },
  { id: 3, parent: 1, testLabel: 'Test 3' },
  { id: 4, parent: 2, testLabel: 'Test 4' },
  { id: 'a', parent: null, testLabel: 'Test 5' },
]

describe('TreeStore', () => {
  let store: TreeStore

  beforeEach(() => {
    store = new TreeStore(sampleItems)
  })

  test('getAll() returns original array', () => {
    expect(store.getAll()).toEqual(sampleItems)
  })

  test('getItem() returns correct item', () => {
    expect(store.getItem(1)).toEqual(sampleItems[0])
    expect(store.getItem('a')).toEqual(sampleItems[4])
    expect(store.getItem(999)).toBeUndefined()
  })

  test('getChildren() returns direct children', () => {
    expect(store.getChildren(1)).toEqual([sampleItems[1], sampleItems[2]])
    expect(store.getChildren(2)).toEqual([sampleItems[3]])
    expect(store.getChildren(3)).toEqual([])
  })

  test('getAllChildren() returns all descendants', () => {
    const descendants = store.getAllChildren(1)
    expect(descendants).toEqual([sampleItems[1], sampleItems[2], sampleItems[3]])
  })

  test('getAllParents() returns path including self', () => {
    const parentsOf4 = store.getAllParents(4)
    expect(parentsOf4).toEqual([sampleItems[3], sampleItems[1], sampleItems[0]])

    const parentsOfRoot = store.getAllParents(1)
    expect(parentsOfRoot).toEqual([sampleItems[0]])
  })

  test('addItem() adds new item', () => {
    const newItem = { id: 99, parent: 1, testLabel: 'New' }
    store.addItem(newItem)

    expect(store.getItem(99)).toEqual(newItem)
    expect(store.getChildren(1)).toContainEqual(newItem)
    expect(store.getAll()).toHaveLength(sampleItems.length + 1)
  })

  test('removeItem() removes item and its descendants', () => {
    store.removeItem(1)
    expect(store.getItem(1)).toBeUndefined()
    expect(store.getItem(2)).toEqual(sampleItems[1])

    store.removeItem(2)
    expect(store.getItem(2)).toBeUndefined()
  })

  test('updateItem() changes parent and fields', () => {
    const updated = { id: 4, parent: null, testLabel: 'top of the hierarchy' }
    store.updateItem(updated)

    expect(store.getItem(4)?.parent).toBeNull()
    expect(store.getItem(4)?.testLabel).toBe('top of the hierarchy')
    expect(store.getChildren(2)).not.toContainEqual(expect.objectContaining({ id: 4 }))
  })
})
