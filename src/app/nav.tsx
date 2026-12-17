// 화면 이동: 세 세계(DKO · STORE · SPACE) × 탭 × 쌓이는 페이지
import { createContext, useContext } from 'react'
import type { Studio, Work } from '@/lib/core'

export type DkoTab = 'chat' | 'comm' | 'play' | 'shop' | 'all'
export type StoreTab = 'today' | 'apps' | 'games' | 'search'
export type SpaceTab = 'works' | 'road' | 'team' | 'stats'
export type From = { from?: HTMLElement | null }
/** 카드가 펼쳐지는 전환: 누른 카드의 자리 · 곡률 */
export type Fr = { x: number; y: number; w: number; h: number; r: number }
export const rectOf = (el?: HTMLElement | null): Fr | undefined => { if (!el || !el.isConnected) return; const b = el.getBoundingClientRect(); if (!b.width || b.bottom < 0 || b.top > innerHeight) return; const c = getComputedStyle(el).borderTopLeftRadius; return { x: b.left, y: b.top, w: b.width, h: b.height, r: c.endsWith('%') ? Math.min(b.width, b.height) * parseFloat(c) / 100 : parseFloat(c) || 0 } }
export type Page =
  | { k: 'app'; id: string; buy?: boolean; fr?: Fr }
  | { k: 'dev'; id: string; sec?: 'road' | 'news' | 'test'; fr?: Fr }
  | { k: 'list'; title: string; ids: string[]; rank?: boolean }
  | { k: 'edit'; id?: string; step?: number }
  | { k: 'news' }
  | { k: 'studio'; fresh?: boolean }
  | { k: 'help'; topic?: string }
  | { k: 'review' }
  | { k: 'wallet'; tab?: 'tc' | 'dot' | 'pt'; fr?: Fr }
  | { k: 'reward'; fr?: Fr; tab?: 'shop' | 'box' }
  | { k: 't3admin'; tab?: 'items' | 'orders' | 'set' }
  | { k: 'me'; fr?: Fr }
  | { k: 'post'; id: string; fr?: Fr }
  | { k: 'write'; ch?: string; shr?: any }
  | { k: 'room'; id: string }
  | { k: 'soon'; t: string; ic?: string; d?: string }
  | { k: 'pass' } | { k: 'dia' } | { k: 'closet' }
  | { k: 'duel' } | { k: 'es' }
  | { k: 'fin' }
  | { k: 'blog'; id?: string } | { k: 'ads' } | { k: 'music' } | { k: 'game'; g: 'stairs' | 'aim' | 'roulette' }
export type Nav = {
  tab: StoreTab; stab: SpaceTab; dtab: DkoTab
  setDTab: (t: DkoTab) => void
  goDko: (t?: DkoTab) => void
  setTab: (t: StoreTab) => void
  setSTab: (t: SpaceTab) => void
  stack: Page[]
  push: (p: Page) => void
  pop: () => void
  openApp: (w: Work, o?: { buy?: boolean } & From) => void
  openDev: (S: Studio | string, o?: { sec?: 'road' | 'news' | 'test' } & From) => void
  run: (w: Work, o?: From) => void
  preview: (w: Work & { _code?: string; _test?: { rid: string; sid: string; ph?: string | null; v?: number } }, o?: From) => void
  list: (title: string, L: Work[], rank?: boolean) => void
  edit: (id?: string, step?: number) => void
  goSpace: (t?: SpaceTab) => void
  goStore: () => void
}
export const NavCtx = createContext<Nav>(null as any)
export const useNav = () => useContext(NavCtx)
export const PageBack = createContext<() => void>(() => {})
export const usePageBack = () => useContext(PageBack)
