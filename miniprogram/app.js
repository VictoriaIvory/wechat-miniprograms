// app.js
App({
  onLaunch: function () {
    this.globalData = {
      // env 参数说明：
      // env 参数决定接下来小程序发起的云开发调用（wx.cloud.xxx）会请求到哪个云环境的资源
      // 此处请填入环境 ID, 环境 ID 可在微信开发者工具右上顶部工具栏点击云开发按钮打开获取
      env: "",
    };
    if (!wx.cloud) {
      console.error("请使用 2.2.3 或以上的基础库以使用云能力");
    } else {
      wx.cloud.init({
        env: this.globalData.env,
        traceUser: true,
      });
    }
  },
});
const worklist = [{
  id: 1,
  title: '我的个人名片',
  desc: '这是我的自我介绍',
  image: '/images/work1.jpg', 
  likes: 128,
  goToProject1: function() {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({url: '/pages/project1/index' 
  })
},
details:{
  pageTitle:'项目一：我的个人名片',
  introduction:'这是我自己的一个简明自我介绍',
  techStack:'WXML,CSS,Javascript',
  role:'独立开发',
  date:'2026.7',
  link:'',
  challenge:'',
  isFinished:'false'
},
},
{
  id: 2,
  title: '项目二：每日计划表',
  desc: '极简风格的购物流程设计',
  image: '/images/work2.jpg', 
  likes: 102,
  details:{
    pageTitle:'项目二：电商小程序 UI',
  introduction:'一个追求极致用户体验的电商购物流程设计，注重简洁与高效。',
  techStack:'Sketch, Figma, Principle',
  role:'项目总监',
  date:'2026.7-',
  link:'',
  challenge:'',
  isFinished:'false'
  }
},
{id:3,
title:'海报设计',
desc:'吸睛的宣传海报设计',
image:'/images/work3.jpg',
likes:167,
details:{
pageTitle:'项目三：创意海报设计',
introduction:'一系列为不同活动设计的宣传海报，注重视觉冲击力和信息传达。',
techStack:'Photoshop, Illustrator',
role:'项目总监',
date:'2026.7-',
link:'',
challenge:'用于宣传项目二的电商程序',
isFinished:'false'
}
},
{
id:4,
title:'备忘录设计',
desc:'记录日程安排的备忘录设计',
image:'/images/work4.jpg',
likes:154,
details:{
pageTitle:'项目四：智能备忘录',
introduction:'一款帮助用户高效管理日程和待办事项的应用设计。',
techStack:'UI/UX Design, User Flow',
role:'项目总监',
date:'2026.7-至今',
link:'',
challenge:'用于宣传项目二的电商程序',
isFinished:'false'
}
}
];
module.exports = {
  worklist:worklist
};
