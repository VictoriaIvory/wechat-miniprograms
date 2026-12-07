// pages/detail/index.js
const appData = require('../../data.js');

Page({
  data: {
    projectInfo: null ,
    workList: []
  },

  onLoad(options) {
    // 1. 获取首页传过来的 id
    const id = parseInt(options.id);
    
    // 2. 在数据列表里查找对应的项目
    const project = appData.workList.find(item => item.id === id); 
    const allProjects = appData.workList || [];
    if (project) {
      // 3. 如果找到了，直接赋值给 projectInfo
      this.setData({
        projectInfo: project,
        workList:allProjects
      });
      
      // 4. 动态修改顶部导航栏标题
      wx.setNavigationBarTitle({
        title: project.title 
      });
    } else {
      console.error("详情页没找到对应的项目数据，ID是：", id);
    }
  },

  // 返回首页
  goHome: function() {
    wx.reLaunch({
      url: '/pages/index/index'
    });
  }
})