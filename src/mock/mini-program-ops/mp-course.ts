/** 小程序课次作业入口 Mock */

export function getMpCourseHomeworkMock() {
  return {
    termName: '新购特训营·8月期',
    lessons: [
      {
        id: 1,
        name: '第1课',
        hasHomework: false,
        taskId: null as number | null,
        statusText: '本节无作业'
      },
      {
        id: 2,
        name: '第2课',
        hasHomework: true,
        taskId: 1,
        statusText: '行为执行型 · 待完成'
      },
      {
        id: 3,
        name: '第3课',
        hasHomework: false,
        taskId: null as number | null,
        statusText: '本节无作业'
      },
      {
        id: 4,
        name: '第4课',
        hasHomework: true,
        taskId: 2,
        statusText: '填报提交型 · 待完成'
      }
    ]
  }
}
