import type { HomeworkDistributionData } from '@/types/mini-program-ops'
import { getHomeworkDistributionMock } from './homework-distribution-mock'

/** 作业作答分布（兼容旧 API 名） */
export function getSurveyOptionStatsMock(taskId: number): HomeworkDistributionData {
  return getHomeworkDistributionMock(taskId)
}
