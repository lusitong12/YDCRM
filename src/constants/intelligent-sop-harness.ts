/**
 * 素材库 × AI 中台（Harness）对接 · 常量
 * 原型演示用；真正落地时员工身份由登录态透传（悠哉 ID）。
 */

/** 当前员工：悠哉 ID + 姓名（我方唯一交付给中台的员工标识） */
export const HARNESS_MOCK_USER = {
  userId: 'YZ100238',
  userName: '李敏'
} as const

/** 中台侧幂等唯一键格式示例（由中台生成，全局唯一且不可复用） */
export const HARNESS_CALLBACK_ID_SAMPLE = 'cb_20261217_000318'
