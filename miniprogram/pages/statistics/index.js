// pages/statistics/index.js
const echarts = require('../../ec-canvas/echarts');
Page({
  data: {
    selectedMonth: '',
    allBillList: [],
    statType: 'expense',
    summaryList: [],
    totalAmount: '0.00',
    ec: {
      lazyLoad: true,
      width: 0,
      height: 200
    },
    hasChartData: false

  },

  onLoad() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const defaultMonth = `${year}-${month < 10 ? '0' + month : month}`;
    this.setData({
      selectedMonth: defaultMonth
    });
    const windowInfo = wx.getWindowInfo();
    const chartWidth = windowInfo.windowWidth - 40;
    this.setData({
      'ec.width': chartWidth,
      'ec.height': 200
    });
    this.loadData();
  },
  loadData() {
    const bills = wx.getStorageSync('my_bill_list') || [];
    this.setData({
      allBillList: bills
    });
    this.calculateSummary();
  },

  // 切换月份
  onMonthChange(e) {
    const newMonth = e.detail.value;
    this.setData({
      selectedMonth: newMonth
    }, () => {
      this.calculateSummary();
    });
  },

  // 切换统计类型（支出/收入）
  switchType(e) {
    const type = e.currentTarget.dataset.type;
    if (type === this.data.statType) return;
    this.setData({
      statType: type
    }, () => {
      this.calculateSummary();
    });
  },

  // 计算汇总
  calculateSummary() {
    const {
      selectedMonth,
      allBillList,
      statType
    } = this.data;
    if (!selectedMonth) return;

    const [targetYear, targetMonth] = selectedMonth.split('-').map(Number);
    // 筛选该月的账单
    const monthBills = allBillList.filter(item => {
      if (!item.createTime) return false;
      const date = new Date(item.createTime);
      return date.getFullYear() === targetYear &&
        (date.getMonth() + 1) === targetMonth &&
        item.type === statType;
    });

    // 按分类聚合
    const categoryMap = {};
    let total = 0;
    monthBills.forEach(item => {
      const amt = parseFloat(item.amount) || 0;
      const cat = item.category || '其他';
      categoryMap[cat] = (categoryMap[cat] || 0) + amt;
      total += amt;
    });

    // 转为数组并计算百分比
    const summaryList = Object.keys(categoryMap).map(key => ({
      category: key,
      amount: categoryMap[key],
      percent: total > 0 ? ((categoryMap[key] / total) * 100).toFixed(1) : 0
    }));
    // 按金额降序排列
    summaryList.sort((a, b) => b.amount - a.amount);

    this.setData({
      summaryList: summaryList,
      totalAmount: total.toFixed(2)
    }, () => {
      // 更新饼图
      setTimeout(() => {
        this.initChart();
      }, 300);
    });
  },

  initChart() {
    const {
      summaryList,
      statType
    } = this.data;
    if (summaryList.length === 0) {
      this.setData({
        hasChartData: false
      });
      return;
    }
    this.setData({
      hasChartData: true
    });
    const getComponent = (retry = 0) => {
      const chartComponent = this.selectComponent('#stat-pie');
      if (chartComponent) {
        const seriesData = summaryList.map(item => ({
          name: item.category,
          value: item.amount
        }));
        console.log('echarts 是否已加载:', echarts);
        chartComponent.init((canvas, canvasWidth, canvasHeight, dpr) => {
          const chart = echarts.init(canvas, null, {
            width: canvasWidth,
            height: canvasHeight,
            devicePixelRatio: dpr
          });
          const option = {
            title: {
              text: `${statType === 'expense' ? '支出' : '收入'}汇总 (¥${this.data.totalAmount})`,
              left: 'center'
            },
            tooltip: {
              trigger: 'item'
            },
            legend: {
              bottom: 0,
              type: 'scroll'
            },
            series: [{
              type: 'pie',
              radius: '60%',
              data: seriesData,
              label: {
                show: true,
                formatter: '{b}\n{d}%'
              }
            }]
          };
          chart.setOption({
            title: {
              text: `${statType === 'expense' ? '支出' : '收入'}汇总 (¥${this.data.totalAmount})`,
              left: 'center',
              top: 10, // 上边距，让标题靠上
              textStyle: {
                fontSize: 14
              }
            },
            tooltip: {
              trigger: 'item'
            },
            legend: {
              bottom: 10, // 下边距，让图例靠下
              left: 'center',
              type: 'scroll',
              itemWidth: 10,
              itemHeight: 10
            },
            series: [{
              type: 'pie',
              radius: ['40%', '65%'], // 适当缩小饼图（内径40%，外径65%）
              center: ['50%', '50%'], // 居中
              data: seriesData,
              label: {
                show: true,
                formatter: '{b}\n{d}%',
                fontSize: 12
              },
              labelLine: {
                length: 10
              }
            }]
          });
          return chart;
        });
      } else if (retry < 3) {
        setTimeout(() => getComponent(retry + 1), 200);
      } else {
        console.error('未找到统计页面的 ec-canvas 组件，请检查 index.json 是否正确引用了 ec-canvas');
      }
    };
    getComponent();
  }
})