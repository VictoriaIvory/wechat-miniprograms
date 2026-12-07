// utils/callUtil.js

/**
 * 拨打电话的通用工具函数
 * @param {string} phoneNumber - 要拨打的电话号码
 * @param {string} [errorMsg='号码无效'] - 号码为空时的提示信息
 */
function makeCall(phoneNumber, errorMsg = '号码无效') {
  if (!phoneNumber) {
    wx.showToast({ title: errorMsg, icon: 'none' });
    return;
  }

  wx.makePhoneCall({
    phoneNumber: String(phoneNumber), // 确保参数是字符串类型
    success: function () {
      console.log("成功发起呼叫: " + phoneNumber);
    },
    fail: function (err) {
      console.error("呼叫失败", err);
      wx.showToast({ title: '呼叫失败', icon: 'none' });
    }
  });
}

module.exports = {
  makeCall: makeCall
};