import { computed, ref, watch, type Ref } from 'vue'

export type DateRange = [string, string] | null

export function dateInRange(value: string, range: DateRange): boolean {
  if (!range) return true
  const [start, end] = range
  return value >= start && value <= end
}

/** 客户端筛选 + 分页（原型列表） */
export function useNpPanelTable<T>(
  source: Ref<T[]>,
  opts: {
    dateField?: keyof T & string
    dateRange?: Ref<DateRange>
    defaultPageSize?: number
  }
) {
  const page = ref(1)
  const pageSize = ref(opts.defaultPageSize ?? 10)

  const filteredRows = computed(() => {
    let list = source.value
    if (opts.dateField && opts.dateRange?.value) {
      const field = opts.dateField
      list = list.filter((row) =>
        dateInRange(String(row[field]), opts.dateRange?.value ?? null)
      )
    }
    return list
  })

  const total = computed(() => filteredRows.value.length)

  const pagedRows = computed(() => {
    const start = (page.value - 1) * pageSize.value
    return filteredRows.value.slice(start, start + pageSize.value)
  })

  watch([() => opts.dateRange?.value, source, pageSize], () => {
    page.value = 1
  })

  function onPageSizeChange() {
    page.value = 1
  }

  return { page, pageSize, filteredRows, pagedRows, total, onPageSizeChange }
}