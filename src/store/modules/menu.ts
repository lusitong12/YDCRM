import { defineStore } from 'pinia'
import { ref } from 'vue'
import { AppRouteRecord } from '@/types/router'
import { getFirstMenuPath } from '@/utils'
import { HOME_PAGE_PATH } from '@/router'
import type { PortalKey } from '@/views/product-hub/catalog'
import { buildMenuForPortal, resolvePortalKey } from '@/views/product-hub/portal-context'
import { isShareMode, isShareMenuAllowed, isShareSubmenuAllowed } from '@/utils/shareScope'

/**
 * 菜单状态管理
 * 管理应用的菜单列表、首页路径、菜单宽度和动态路由移除函数
 */
export const useMenuStore = defineStore('menuStore', () => {
  /** 首页路径 */
  const homePath = ref(HOME_PAGE_PATH)
  /** 菜单列表 */
  const menuList = ref<AppRouteRecord[]>([])
  /** 菜单宽度 */
  const menuWidth = ref('')
  /** 存储路由移除函数的数组 */
  const removeRouteFns = ref<(() => void)[]>([])
  /** 当前子系统门户（null = 工作台首页） */
  const activePortal = ref<PortalKey | null>(null)

  /**
   * 设置菜单列表
   * @param list 菜单路由记录数组
   */
  const setMenuList = (list: AppRouteRecord[]) => {
    menuList.value = list
    setHomePath(HOME_PAGE_PATH || getFirstMenuPath(list))
  }

  /**
   * 按路径切换侧栏：工作台仅入口 / 子系统显示对应菜单
   * 每次按当前门户重建，保证子菜单为绝对路径
   */
  /**
   * 递归过滤分享模式下的菜单树：
   * - 一级菜单：仅保留选中的模块
   * - 子菜单：模块级全部保留；页面级仅保留选中页面（含其父级以维持层级）
   */
  const filterShareMenus = (list: AppRouteRecord[]): AppRouteRecord[] => {
    return list.reduce((acc: AppRouteRecord[], item) => {
      if (!isShareMenuAllowed(item.path)) return acc
      const node = { ...item }
      if (node.children?.length) {
        node.children = filterShareChildren(node.children)
        // 一级菜单本身已通过 module 校验，即使 children 被清空也保留（避免出现空壳可点）
      }
      acc.push(node)
      return acc
    }, [])
  }

  const filterShareChildren = (list: AppRouteRecord[]): AppRouteRecord[] => {
    return list.reduce((acc: AppRouteRecord[], item) => {
      const node = { ...item }
      const childAllowed = isShareSubmenuAllowed(item.path)
      let childKept: AppRouteRecord[] = []
      if (node.children?.length) {
        childKept = filterShareChildren(node.children)
        node.children = childKept
      }
      // 自身命中，或存在被保留的后代（维持到达深层页面的层级），则保留
      if (childAllowed || childKept.length > 0) {
        acc.push(node)
      }
      return acc
    }, [])
  }

  const syncPortalMenu = (path: string) => {
    const portal = resolvePortalKey(path)
    activePortal.value = portal
    let menus = buildMenuForPortal(portal)
    // 受限分享模式：侧栏按分享参数过滤（模块级 / 页面级）
    if (isShareMode()) {
      menus = filterShareMenus(menus)
    }
    setMenuList(menus)
  }

  /**
   * 获取首页路径
   * @returns 首页路径字符串
   */
  const getHomePath = () => homePath.value

  /**
   * 设置主页路径
   * @param path 主页路径
   */
  const setHomePath = (path: string) => {
    homePath.value = path
  }

  /**
   * 添加路由移除函数
   * @param fns 要添加的路由移除函数数组
   */
  const addRemoveRouteFns = (fns: (() => void)[]) => {
    removeRouteFns.value.push(...fns)
  }

  /**
   * 移除所有动态路由
   * 执行所有存储的路由移除函数并清空数组
   */
  const removeAllDynamicRoutes = () => {
    removeRouteFns.value.forEach((fn) => fn())
    removeRouteFns.value = []
  }

  /**
   * 清空路由移除函数数组
   */
  const clearRemoveRouteFns = () => {
    removeRouteFns.value = []
  }

  return {
    menuList,
    menuWidth,
    removeRouteFns,
    activePortal,
    setMenuList,
    syncPortalMenu,
    getHomePath,
    setHomePath,
    addRemoveRouteFns,
    removeAllDynamicRoutes,
    clearRemoveRouteFns
  }
})
