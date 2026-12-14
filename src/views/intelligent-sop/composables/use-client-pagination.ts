import { computed, ref, watch, type MaybeRefOrGetter, toValue } from 'vue'

/** 前端列表分页（Mock 全量拉取后切片） */
export function useClientPagination<T>(source: MaybeRefOrGetter<T[]>, defaultPageSize = 10) {
  const page = ref(1)
  const pageSize = ref(defaultPageSize)

  watch(
    () => toValue(source),
    () => {
      page.value = 1
    }
  )

  const total = computed(() => toValue(source).length)

  const pagedList = computed(() => {
    const rows = toValue(source)
    const start = (page.value - 1) * pageSize.value
    return rows.slice(start, start + pageSize.value)
  })

  function onSizeChange() {
    page.value = 1
  }

  return { page, pageSize, total, pagedList, onSizeChange }
}
