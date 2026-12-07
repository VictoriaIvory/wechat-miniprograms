import * as echarts from '../../ec-canvas/echarts';
Page({
  data: {
    amount: '',
    remark: '',
    billType: 'expense',
    selectedCategory: '',
    categoryIndex: 0,
    currentCategories: [],
    allCategories: {
      'expense': ['🍜 餐饮', '🚇 交通', '🛍️ 购物', '🎬 娱乐', '💡 生活缴费', '📚 学费', '📦 其他'],
      'income': ['💼 工资', '🎓 奖学金', '📈 股票', '🎁 意外收入']
    },
    billList: [],
    allBillList: [],
    groupedBills: [],
    selectedMonth: '',
    totalExpense: '0.00',
    totalIncome: '0.00',
    balance: '0.00',
    showEditModal: false,
    currentEditId: null,
    editForm: {
      amount: '',
      category: '',
      remark: ''
    },
    editCategoryList: [],
    editBillType: 'expense',
    ec: {
      lazyLoad: true,
      width: 0,
      height: 200
    },
    chartType: 'expense',
    chartWidth: 0,
    chartHeight: 200,
    hasChartData: false,
    budget: 5000,
    budgetUsed: 0,
    budgetRemain: 0,
    budgetMonth: '',
    usedPercent: 0,
    percentSymbol: '%',
    showBudgetModal: false,
    tempBudget: '',
  },

  onLoad() {
    const windowInfo = wx.getWindowInfo();
    const windowWidth = windowInfo.windowWidth;
    const chartWidth = windowWidth - 40;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const defaultMonth = `${year}-${month < 10 ? '0' + month : month}`;
    const savedBudget = wx.getStorageSync('monthly_budget');
if (savedBudget && savedBudget > 0) {
  this.setData({ budget: savedBudget });
}
    this.setData({
      selectedMonth: defaultMonth,
      currentCategories: this.data.allCategories['expense'],
      chartWidth: chartWidth,
      chartHeight: 200,
      ec: {
        lazyLoad: true,
        width: chartWidth,
        height: 200
      }
    });
    this.loadAllBills();
    this.filterByMonth(this.data.selectedMonth);
    this.loadBudget()
  },

  saveBudget() {
    const newBudget = parseFloat(this.data.tempBudget);
    if (!newBudget || newBudget <= 0) {
      wx.showToast({ title: '请输入有效金额（大于0）', icon: 'none' });
      return; // 不存储，不关闭弹窗
    }
    this.setData({
      budget: newBudget,
      showBudgetModal: false
    }, () => {
      wx.setStorageSync('monthly_budget', newBudget);
      this.calculateTotal();
      wx.showToast({ title: '预算已更新', icon: 'success' });
    });
  },

  loadAllBills() {
    const bills = wx.getStorageSync('my_bill_list') || [];
    this.setData({
      allBillList: bills
    });
    console.log('📦 加载所有账单:', bills.length, '条');
  },

  filterByMonth(monthStr) {
    if (!monthStr) return;
    const [targetYear, targetMonth] = monthStr.split('-').map(Number);
    const filteredList = this.data.allBillList.filter(item => {
      if (!item.createTime) return false;
      const date = new Date(item.createTime);
      return date.getFullYear() === targetYear &&
        (date.getMonth() + 1) === targetMonth;
    });
    this.setData({
      billList: filteredList,
      groupedBills: this.groupBillsByDate(filteredList)
    });
    this.calculateTotal();
    this.calculateBudget();
    console.log(`📆 筛选 ${monthStr} 的账单:`, filteredList.length, '条');
    setTimeout(() => {
      this.initChart();
    }, 300);
  },

  calculateTotal() {
    let totalExpense = 0;
    let totalIncome = 0;
    this.data.billList.forEach(item => {
      if (item.type === 'expense') totalExpense += item.amount;
      else if (item.type === 'income') totalIncome += item.amount;
    });
    const balance = totalIncome - totalExpense;
    const budget = this.data.budget || 0; // 防止 undefined
    const used = totalExpense;
    const remain = budget - used;
    const percent = this.data.budget > 0 ? Math.min((totalExpense / this.data.budget) * 100, 100) : 0;

    this.setData({
      totalExpense: totalExpense.toFixed(2),
      totalIncome: totalIncome.toFixed(2),
      balance: balance.toFixed(2),
      usedAmount: used.toFixed(2),
      remain: remain.toFixed(2),
      usedPercent: Math.round(percent)
    });

    // 调试日志（上线后可删除）
    console.log('预算:', budget, '已用:', used, '剩余:', remain, '进度:', percent);
  },

  onAmountInput(e) {
    this.setData({
      amount: e.detail.value
    });
  },
  onRemarkInput(e) {
    this.setData({
      remark: e.detail.value
    });
  },
  onCategoryChange(e) {
    const index = e.detail.value;
    this.setData({
      selectedCategory: this.data.currentCategories[index],
      categoryIndex: index
    });
  },
  onTypeChange(e) {
    const type = e.detail.value;
    const newCategoryList = this.data.allCategories[type];
    this.setData({
      billType: type,
      currentCategories: newCategoryList,
      selectedCategory: '',
      categoryIndex: 0
    });
  },
  onAdd() {
    const {
      amount,
      remark,
      selectedCategory,
      billType
    } = this.data;
    if (!amount || !selectedCategory) {
      wx.showToast({
        title: '请填写完整金额和分类',
        icon: 'none'
      });
      return;
    }
    const newBill = {
      id: Date.now(),
      createTime: Date.now(),
      timeStr: this.formatTime(new Date()),
      amount: parseFloat(amount),
      category: selectedCategory,
      remark: remark || '',
      type: billType
    };
    const newAllList = [newBill, ...this.data.allBillList];
    wx.setStorageSync('my_bill_list', newAllList);
    this.setData({
      allBillList: newAllList,
      amount: '',
      remark: '',
      selectedCategory: ''
    }, () => {
      this.filterByMonth(this.data.selectedMonth);
      wx.showToast({
        title: '记账成功',
        icon: 'success'
      });
    });
  },

  initChart() {
    const list = this.data.billList;
    const chartType = this.data.chartType;
    const filtered = list.filter(item => item.type === chartType);
    const categoryMap = {};
    filtered.forEach(item => {
      const amt = parseFloat(item.amount) || 0;
      const name = item.category || '其他';
      categoryMap[name] = (categoryMap[name] || 0) + amt;
    });
    const seriesData = [];
    for (let key in categoryMap) {
      seriesData.push({
        name: key,
        value: categoryMap[key]
      });
    }
    if (seriesData.length === 0) {
      console.warn('⚠️ 当前无支出数据，显示空状态');
      this.setData({
        hasChartData: false
      });
      return;
    }
    this.setData({
      hasChartData: true
    });
    this.chartComponent = this.selectComponent('#mychart-dom-pie');
    if (!this.chartComponent) {
      console.error('❌ 未找到 ec-canvas 组件！请检查 id 是否为 #mychart-dom-pie');
      return;
    }
    this.chartComponent.init((canvas, canvasWidth, canvasHeight, dpr) => {
      console.log(`📐 Canvas 尺寸: ${canvasWidth} x ${canvasHeight}, dpr=${dpr}`);
      const chart = echarts.init(canvas, null, {
        width: canvasWidth,
        height: canvasHeight,
        devicePixelRatio: dpr
      });
      const option = {
        title: {
          text: `支出总计: ¥${seriesData.reduce((s, i) => s + i.value, 0).toFixed(2)}`,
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
            show: true
          }
        }]
      };
      chart.setOption(option);
      console.log('✅ 图表渲染完成');
      return chart;
    });
  },

  switchChart(e) {
    const type = e.currentTarget.dataset.type;
    if (type === this.data.chartType) return;
    this.setData({
      chartType: type
    }, () => {
      this.initChart();
    });
  },

  onEdit(e) {
    this.setData({
      'editForm.remark': e.detail.value
    });
  },
  hideEditModal() {
    this.setData({
      showEditModal: false
    });
  },
  onEditAmountInput(e) {
    this.setData({
      'editForm.amount': e.detail.value
    });
  },
  onEditRemarkInput(e) {
    this.setData({
      'editForm.remark': e.detail.value
    });
  },
  onEditCategoryChange(e) {
    const index = e.detail.value;
    const list = this.data.editCategoryList || [];
    if (list.length > index) {
      this.setData({
        'editForm.category': list[index]
      });
    }
  },
  saveEdit() {
    const {
      amount,
      category,
      remark
    } = this.data.editForm;
    if (!amount || !category) {
      wx.showToast({
        title: '请填写完整',
        icon: 'none'
      });
      return;
    }
  },
  onDelete(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确认要删除这条账单吗？',
      success: (res) => {
        if (res.confirm) {
          const newAllList = this.data.allBillList.filter(item => item.id !== id);
          wx.setStorageSync('my_bill_list', newAllList);
          this.setData({
            allBillList: newAllList
          });
          this.filterByMonth(this.data.selectedMonth);
          wx.showToast({
            title: '已删除',
            icon: 'success'
          });
        }
      }
    });
  },

  formatTime(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hour = date.getHours();
    const minute = date.getMinutes();
    return `${year}年${month}月${day}日 ${hour < 10 ? '0' + hour : hour}:${minute < 10 ? '0' + minute : minute}`;
  },

  groupBillsByDate(bills) {
    const groups = {};
    bills.forEach(item => {
      const date = new Date(item.createTime);
      const dateStr = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
      if (!groups[dateStr]) {
        groups[dateStr] = [];
      }
      groups[dateStr].push(item);
    });
    const groupList = Object.keys(groups).map(key => ({
      date: key,
      items: groups[key]
    }));
    groupList.sort((a, b) => {
      const dateA = new Date(a.items[0].createTime);
      const dateB = new Date(b.items[0].createTime);
      return dateB - dateA;
    });
    return groupList;
  },

  onMonthChange: function (e) {
    const newMonth = e.detail.value;
    this.setData({
      selectedMonth: newMonth,
      searchKeyword: ''
    });
    this.filterByMonth(newMonth);
  },

  onSearchInput(e) {
    const keyword = e.detail.value.trim();
    this.setData({
      searchKeyword: keyword
    });
    this.applySearchFilter();
  },

  clearSearch() {
    this.setData({
      searchKeyword: ''
    });
    this.applySearchFilter();
  },

  applySearchFilter() {
    const keyword = this.data.searchKeyword.toLowerCase();
    if (!keyword) {
      this.setData({
        groupedBills: this.groupBillsByDate(this.data.billList)
      });
      return;
    }
    const filtered = this.data.billList.filter(item =>
      item.remark && item.remark.toLowerCase().includes(keyword)
    );
    this.setData({
      groupedBills: this.groupBillsByDate(filtered)
    });
  },
  goToStatistics() {
    wx.navigateTo({
      url: '/pages/statistics/index'
    });
  },

  // 加载预算数据
  loadBudget() {
    const month = this.data.selectedMonth; // 比如 '2026-08'
    const budgets = wx.getStorageSync('monthly_budgets') || {};
    const budget = budgets[month] || 0;
    this.setData({
      budget,
      budgetMonth: month
    });
    this.calculateBudget();
  },

  // 计算预算使用情况
  calculateBudget() {
    const totalExpense = parseFloat(this.data.totalExpense) || 0;
    const budget = this.data.budget || 0;
    const used = totalExpense;
    const remain = budget - used;
    this.setData({
      budgetUsed: used.toFixed(2),
      budgetRemain: remain.toFixed(2)
    });
  },

  // 设置预算
  setBudget() {
    wx.showModal({
      title: '设置本月预算',
      editable: true,
      placeholderText: '请输入预算金额（元）',
      success: (res) => {
        if (res.confirm) {
          const value = parseFloat(res.content);
          if (isNaN(value) || value <= 0) {
            wx.showToast({
              title: '请输入有效金额',
              icon: 'none'
            });
            return;
          }
          const month = this.data.selectedMonth;
          const budgets = wx.getStorageSync('monthly_budgets') || {};
          budgets[month] = value;
          wx.setStorageSync('monthly_budgets', budgets);
          this.setData({
            budget: value
          });
          this.calculateBudget();
          wx.showToast({
            title: '预算设置成功',
            icon: 'success'
          });
        }
      }
    });
  },
  // 显示修改预算弹窗
  showEditBudget() {
    this.setData({
      showBudgetModal: true,
      tempBudget: this.data.budget.toString()
    });
  },
  // 隐藏弹窗
  hideBudgetModal() {
    this.setData({
      showBudgetModal: false
    });
  },
  // 监听输入
  onBudgetInput(e) {
    this.setData({
      tempBudget: e.detail.value
    });
  },
  // 保存预算
  saveBudget() {
    const newBudget = parseFloat(this.data.tempBudget);
    if (!newBudget || newBudget <= 0) {
      wx.showToast({
        title: '请输入有效金额',
        icon: 'none'
      });
      return;
    }
    this.setData({
      budget: newBudget,
      showBudgetModal: false
    }, () => {
      this.calculateTotal(); // 重新计算进度
      wx.showToast({
        title: '预算已更新',
        icon: 'success'
      });
    });
  },
  stopPropagation() {}
});