// index.js
var appData = require('../../data.js');

Page({
  data: {
    workList: [
      {
        id: 1, // 对应个人名片
        title: "个人名片",
        image: "/images/work1.jpg",
        page:"" 
      },
      {
        id: 2, // 对应每日计划表
        title: "每日计划表",
        image: "/images/work2.jpg" ,
        page:"project2"
      },
      {
        id:3,
        title:"个人记账本",
        image:"/images/work3.jpg",
        page:"project3"
      },
      {
        id:4,
        title:"到期管理",
        image:"/images/work4.jpg",
        page:"project4"
      }
    ]
  },

  onLoad: function () {
    // 打印一下数据，方便调试看是否读取成功
    console.log('首页加载的数据:', appData.workList);

    this.setData({
      // 修正：赋值给 workList
      workList: appData.workList
    });
  },

  onCardTap: function(e) {
    var id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/project1/index?id=' + id
    });
  }
})