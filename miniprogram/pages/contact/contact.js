// pages/contact/contact.js
const callUtil = require('../../utils/callUtil.js');

Page({
  data: {
    // 你的个人或业务联系方式
    phoneNumber: '13800138000', // 这里替换为你的真实号码
    contactName: '张三',
    contactTitle: '项目经理'
  },

  /**
   * 点击拨打按钮的事件处理函数
   */
  handleMakeCall: function() {
    const { phoneNumber } = this.data;
    callUtil.makeCall(phoneNumber, '请设置联系电话');
  }
});