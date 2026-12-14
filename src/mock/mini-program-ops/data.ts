/**
 * 教学运营 / 小程序作业 Mock — 序号、可变数据与分页
 */

import type {
  CollectRow,
  HomeworkRule,
  HomeworkTask,
  QuestionItem,
  TeachingPaper
} from '@/types/mini-program-ops'
import { PAPER_SEED } from './seed-papers'
import { backfillCollectSnapshots } from './collect-snapshot'
import { COLLECT_SEED } from './seed-collects'
import { QUESTION_SEED } from './seed-questions'
import { RULE_SEED } from './seed-rules'
import { TASK_SEED } from './seed-tasks'

export let paperSeq = 2
export let questionSeq = 5
export let taskSeq = 5
export let collectSeq = 16
export let ruleSeq = 3

export let papers: TeachingPaper[] = PAPER_SEED
export let questions: QuestionItem[] = QUESTION_SEED
export let tasks: HomeworkTask[] = TASK_SEED
export let collects: CollectRow[] = COLLECT_SEED
export let rules: HomeworkRule[] = RULE_SEED

backfillCollectSnapshots(collects, tasks)

export function setPapers(next: TeachingPaper[]) {
  papers = next
}

export function bumpPaperSeq() {
  paperSeq += 1
  return paperSeq
}

export function setQuestions(next: QuestionItem[]) {
  questions = next
}

export function setTasks(next: HomeworkTask[]) {
  tasks = next
}

export function setCollects(next: CollectRow[]) {
  collects = next
}

export function setRules(next: HomeworkRule[]) {
  rules = next
}

export function bumpRuleSeq() {
  ruleSeq += 1
  return ruleSeq
}

export function bumpQuestionSeq() {
  questionSeq += 1
  return questionSeq
}

export function bumpTaskSeq() {
  taskSeq += 1
  return taskSeq
}

export function bumpCollectSeq() {
  collectSeq += 1
  return collectSeq
}

export function paginate<T>(list: T[], page = 1, pageSize = 10) {
  const start = (page - 1) * pageSize
  return { list: list.slice(start, start + pageSize), total: list.length }
}
