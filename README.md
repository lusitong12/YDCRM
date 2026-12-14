# 06YDCRM

从 A01-CRM 产品工作台拆出的 **源达 CRM 现行系统** 独立原型项目。

## 范围

包含产品工作台中「CRM」入口对应业务线：

- 销售工作台 / 期次统计 / 待办监管
- 消息触达（智能 SOP）
- 销售数据中心与业务统计
- 客户管理、引擎配置/管理、建期建班
- 教学运营（作业体系）、电销资源

不包含：新CRM、螳螂CRM、乐好课CRM、小程序学员端、其他原型示意、流程图独立门户。

## 启动

```bash
pnpm install   # 或 npm install
pnpm dev       # 或 npm run dev
```

默认端口 **3007**（`A01-CRM` 为 **3006**），可在 `.env` 的 `VITE_PORT` 修改。

开发规范见 [README-DEV.md](./README-DEV.md)，Agent 交付指南见 [AGENTS.md](./AGENTS.md)。
