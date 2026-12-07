# 微信小程序：四个独立小应用

四个从零独立开发的小程序实践项目，覆盖个人名片、任务管理、记账理财、物品到期提醒四类场景。每个项目均包含完整的页面、样式与业务逻辑，数据使用小程序本地存储（`wx.setStorageSync`），无需后端即可运行。

> 说明：仓库中的个人身份信息已改为示例值，`appid` 为占位符；如需在微信开发者工具中运行，请在 `project.config.json` 中替换为你自己的 AppID。

## 项目一览

| 项目 | 主要内容 | 关键技术 |
|---|---|---|
| 个人名片 | 个人信息、教育背景、荣誉奖项、技能展示的分页卡片 | WXML 列表渲染、数据驱动 |
| 每日计划表 | 任务增删改、完成状态切换、按日期筛选、进度统计 | 本地持久化、状态管理 |
| 个人记账本 | 收支流水、按月筛选、分类饼图、月度预算管理 | ECharts 图表、数据聚合、多页面协同 |
| 到期管理 | 物品录入、临期/过期智能预警、扫码录入、统计概览 | 微信扫码 API、日期计算、ECharts |

## 目录结构

```
miniprogram-1/
├── app.json                 # 页面路由与窗口配置
├── project.config.json      # 项目配置（AppID 为占位符）
├── miniprogram/
│   ├── data.js              # 四个项目的展示数据
│   ├── pages/
│   │   ├── index/           # 首页：作品列表
│   │   ├── detail/          # 项目详情页
│   │   ├── project2/        # 每日计划表
│   │   ├── project3/        # 个人记账本
│   │   ├── project4/        # 到期管理
│   │   ├── statistics/      # 记账统计页
│   │   └── contact/         # 联系页
│   ├── ec-canvas/           # ECharts 小程序组件
│   └── utils/               # 工具函数
└── cloudfunctions/          # 云开发模板函数
```

## 运行方式

1. 用[微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)导入本目录
2. 在 `project.config.json` 中把 `appid` 替换为你的小程序 AppID（或选择「测试号」）
3. 编译预览即可，数据全部存于本地，无需配置云环境

## 开发说明

- 独立开发，2026 年 7–8 月完成
- 技术栈：微信小程序原生框架（WXML + WXSS + JavaScript）+ ECharts
- 数据层：`wx.setStorageSync` / `wx.getStorageSync` 本地持久化
