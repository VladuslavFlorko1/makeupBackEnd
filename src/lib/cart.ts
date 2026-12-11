'use client'

import { useSyncExternalStore } from 'react'

export type CartItem = {
  sku: string
  productId: string
  slug: string
  title: string
  variantLabel?: string
  price: number
  image?: string
  quantity: number
}

const KEY = 'cart:v1'
const EMPTY: CartItem[] = []
let cache: CartItem[] | null = null
const listeners = new Set<() => void>()

function read(): CartItem[] {
  if (typeof window === 'undefined') return EMPTY
  if (cache) return cache
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? '[]') as CartItem[]
  } catch {
    cache = []
  }
  return cache
}

function write(items: CartItem[]) {
  cache = items
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
  }
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export function addToCart(item: Omit<CartItem, 'quantity'>, quantity = 1) {
  const items = [...read()]
  const i = items.findIndex((x) => x.sku === item.sku)
  if (i >= 0)
    items[i] = { ...items[i], ...item, quantity: Math.min(99, items[i].quantity + quantity) }
  else items.push({ ...item, quantity: Math.min(99, quantity) })
  write(items)
}

export function setQuantity(sku: string, quantity: number) {
  write(
    read().map((x) =>
      x.sku === sku ? { ...x, quantity: Math.max(1, Math.min(99, quantity)) } : x,
    ),
  )
}

export function removeFromCart(sku: string) {
  write(read().filter((x) => x.sku !== sku))
}

export function clearCart() {
  write([])
}

export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY)
}

export const cartTotal = (items: CartItem[]) => items.reduce((s, i) => s + i.price * i.quantity, 0)
export const cartCount = (items: CartItem[]) => items.reduce((s, i) => s + i.quantity, 0)

// стан спливаючого вікна кошика
let uiOpen = false
const uiListeners = new Set<() => void>()
const setUi = (v: boolean) => {
  uiOpen = v
  uiListeners.forEach((l) => l())
}
export const openCart = () => setUi(true)
export const closeCart = () => setUi(false)

export function useCartOpen(): boolean {
  return useSyncExternalStore(
    (l) => {
      uiListeners.add(l)
      return () => {
        uiListeners.delete(l)
      }
    },
    () => uiOpen,
    () => false,
  )
}
