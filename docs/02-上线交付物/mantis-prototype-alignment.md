# 螳螂 CRM 原型对齐报告（客户运营已全覆盖）

## 列表 + 新建（/list、/create）

- **新客户运营** `/mantis-crm/customer-ops/new-customer-ops/list` · `NewCustomerOps*`
- **私聊SOP** `/mantis-crm/customer-ops/private-sop/list` · `SopList/Form`
- **群聊SOP** `/mantis-crm/customer-ops/group-sop/list` · `SopList/Form`
- **标签SOP** `/mantis-crm/customer-ops/tag-sop/list` · `SopList/Form`
- **客户旅程** `/mantis-crm/customer-ops/journey/list` · `JourneyList/Form`
- **AI智能体** `/mantis-crm/customer-ops/ai-agent/list` · `AiAgentList/PlanForm`
- **群聊智能体** `/mantis-crm/customer-ops/group-ai/list` · `GroupAiList/ConfigForm`
- **AI销售助手** `/mantis-crm/customer-ops/ai-sales/list` · `AiSalesList/ConfigForm`
- **关键词回复** `/mantis-crm/customer-ops/keyword-reply/list` · `OpsCatalog`
- **营销SOP模板库** `/mantis-crm/customer-ops/camp-sop-tpl/list` · `OpsCatalog`
- **预处理机器人** `/mantis-crm/customer-ops/pre-bot/list` · `OpsCatalog`
- **批量拉群** `/mantis-crm/customer-ops/batch-group/list` · `OpsCatalog`
- **智能语音** `/mantis-crm/customer-ops/smart-voice/list` · `OpsCatalog`
- **预处理机器人** `/mantis-crm/customer-ops/pre-bot/list` · `PreBotList/PromptForm`

## 仅列表（工作台/会话/任务视图）

- **员工工作台 · StaffWorkbenchPage** `/mantis-crm/customer-ops/staff-workbench/list`
- **个人工作台 · PersonalWorkbenchPage** `/mantis-crm/customer-ops/personal-workbench/list`
- **AI资料库 · AiKbListPage** `/mantis-crm/customer-ops/ai-kb/list`
- **任务视图** `/mantis-crm/customer-ops/task-view/list`

## 智能语音（二级 Tab）

- **语音模型** `/mantis-crm/customer-ops/smart-voice/voice-model` · `SmartVoiceSubPage`
- **语音明细** `/mantis-crm/customer-ops/smart-voice/voice-detail` · `SmartVoiceSubPage`
- **语音机器人** `/mantis-crm/customer-ops/smart-voice/voice-robot` · `SmartVoiceSubPage`

## 商城中心

- **商城配置 · MallCfgPage** `/mantis-crm/mall/mall-cfg/list`
- **商城商品配置 · MallProductPage** `/mantis-crm/mall/mall-product/list`

## 群发任务（二级 Tab）

- **高级群发** `/mantis-crm/customer-ops/mass-send/advanced` · `MassSendPage`
- **极速群发** `/mantis-crm/customer-ops/mass-send/fast` · `MassSendPage`
- **企业微信群发** `/mantis-crm/customer-ops/mass-send/wecom` · `MassSendPage`
- **发布朋友圈** `/mantis-crm/customer-ops/mass-send/moments/list` · `MomentsList/Form · /moments/list`

配置源：`src/views/mantis-crm/schema/customer-ops-config.ts`

命令：`npm run mantis:alignment`
