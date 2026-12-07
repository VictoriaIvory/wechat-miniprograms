// data.js (修复版)
module.exports = {
  workList : [
    {
      id: 1,
      title: "项目一：我的个人名片",
      image: "/images/work1.jpg",
      details: {
        pageTitle: "个人名片 - 示例展示",
        blocks: [
          {
            title: "👤 个人信息",
            list: [
              { label: "姓名", value: "示例姓名" },
              { label: "年龄", value: "18岁" },
              { label: "联系方式", value: "138-0000-0000（示例）" },
              { label: "地址", value: "示例地址" }
            ]
          },
          {
            title: "🎓 教育背景",
            list: [
              { label: "学校", value: "华中科技大学" },
              { label: "意向专业", value: "软件工程" }
            ]
          },
          {
            title: "🏆 荣誉奖项",
            list: [
              { label: "数学竞赛", value: "全国大学生数学竞赛　省级二等奖" },
              { label: "物理竞赛", value: "2024年北京市高中物理拔尖创新能力测试一等奖，42届全国中学生物理竞赛（北京赛区）高二组初赛一等奖、复赛二等奖及北京赛区三等奖" },
              {
                label: " 化学竞赛",value:"2025年高中化学奥林匹克北京预选赛三等奖"
              }
            ]
          },
          {
            title: "🛠️ 技能与工具",
            list: [
              { label: "编程语言", value: "Python, JavaScript, Java, C, C++" },
              { label: "开发工具", value: "VS Code, Git, Docker" },
              { label: "数据库", value: "MySQL, MongoDB" }
            ]
          }
        ]
      }
    },

    {
      "id": 2,
      "title": "项目二：每日计划表",
      "image": "/images/work2.jpg",
      "details": {
        "pageTitle": "每日计划表",
        "blocks": [
          {
            "title": "项目概述",
            "list": [
              { "label": "项目角色", "value": "独立开发" },
              { "label": "设计时间", "value": "2026年7月" },
              { "label": "设计工具", "value": "微信小程序 + WXML + CSS + JavaScript" }
            ]
          },
          {
            "title": "核心功能",
            "list": [
              { "label": "任务管理", "value": "支持添加、编辑、删除任务，并标记完成状态" },
              { "label": "日期筛选", "value": "可按今日、本周或自定义日期查看任务清单" },
              { "label": "进度统计", "value": "首页卡片展示今日任务总数与已完成数量，进度一目了然" }
            ]
          },
          {
            "title": "设计亮点",
            "list": [
              { "label": "状态区分", "value": "已完成任务与未完成任务通过颜色与样式清晰区分，视觉反馈明确" },
              { "label": "数据持久化", "value": "所有任务数据存入本地存储，关闭小程序后自动恢复" },
              { "label": "简洁交互", "value": "点击任务即可切换完成状态，长按或滑动可触发删除，操作路径短" }
            ]
          }
        ],
        "title": "项目介绍",
        "isTextBlock": true,
        "content": "每日计划表是一款轻量级的待办事项管理工具，帮助用户高效规划每日任务。通过清晰的列表展示、快速的状态切换与日期筛选功能，让日常事务管理变得简单有序。\n\n本项目是我在完成名片小程序后的第二个实践作品，重点练习了列表渲染、状态管理和本地数据持久化，为后续更复杂的功能开发打下了坚实基础。"
      },
      page:"project2"
    },

    {
      "id": 3,
      "title": "项目三：个人记账本",
      "image": "/images/work3.jpg",
      "details": {
        "pageTitle": "个人记账本",
        "blocks": [
          {
            "title": "项目概述",
            "list": [
              { "label": "项目角色", "value": "独立开发" },
              { "label": "设计时间", "value": "2026年7月 - 8月" },
              { "label": "设计工具", "value": "微信小程序 + ECharts + JavaScript + WXML + CSS" }
            ]
          },
          {
            "title": "核心功能",
            "list": [
              { "label": "流水记账", "value": "支持记录收入和支出，选择分类并添加备注" },
              { "label": "按月筛选", "value": "按月份查看账单列表，统计当月收支与结余" },
              { "label": "数据可视化", "value": "基于 ECharts 绘制支出/收入饼图，分类占比一目了然" },
              { "label": "月度统计", "value": "独立统计页面展示各分类汇总金额、占比及进度条" },
              { "label": "预算管理", "value": "设置月度预算，实时显示已用金额、剩余金额及进度条" }
            ]
          },
          {
            "title": "设计亮点",
            "list": [
              { "label": "数据持久化", "value": "所有账单数据存入本地存储，随时随地查看与编辑" },
              { "label": "图表交互", "value": "饼图支持支出/收入切换，统计页面同步更新，数据联动流畅" },
              { "label": "账单分组", "value": "按日期自动分组展示，结构清晰，易于浏览" },
              { "label": "分类 Emoji", "value": "为每个分类配置专属 Emoji 图标，界面更生动、信息识别更快" }
            ]
          }
        ],
        "title": "项目介绍",
        "isTextBlock": true,
        "content": "个人记账本是一款功能完善的财务管理工具，帮助用户轻松记录日常收支、追踪消费结构、管理月度预算。项目覆盖了记账、统计、预算、可视化分析等完整的财务工具链路。\n\n这是我目前完成的功能最丰富的小程序项目，在开发过程中深入实践了本地存储、ECharts 图表集成、复杂数据聚合与筛选、多页面协同等关键技术，是小程序开发能力的综合性体现。"
      },
      page:"project3"
    },

    {
      "id": 4,
      "title": "项目四：到期管理",
      "image": "/images/work4.jpg",
      "details": {
        "pageTitle": "个人物品到期管理助手",
        "blocks": [
          {
            "title": "项目概述",
            "list": [
              { "label": "项目角色", "value": "独立开发" },
              { "label": "设计时间", "value": "2026年8月" },
              { "label": "设计工具", "value": "微信小程序 + JavaScript + ECharts" }
            ]
          },
          {
            "title": "核心功能",
            "list": [
              { "label": "物品管理", "value": "支持录入名称、分类、购买日期、到期日期" },
              { "label": "智能预警", "value": "自动标记即将到期与已过期物品" },
              { "label": "扫码录入", "value": "调用微信扫码，快速创建物品" },
              { "label": "统计概览", "value": "总物品数、临期数、过期数一目了然" }
            ]
          }
        ],
        "title": "项目介绍",
        "isTextBlock": true,
        "content": "到期管理是一款基于微信小程序的个人物品有效期追踪工具。它帮助你统一管理家中食品、化妆品、图书借阅等有到期期限的物品，通过智能预警和可视化的状态标识，让你不再错过任何重要日期。"
      },
      page:"project4"
    }

  ]
};