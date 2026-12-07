// pages/project4/index.js
Page({
  data: {
    items: [],
    categories: ['全部', '食品', '图书', '美妆', '其他'],
    currentCategory: '全部',
    totalCount: 0,
    warningCount: 0,
    expiredCount: 0,
    // 表单弹窗
    showModal: false,
    isEdit: false,
    editId: null,
    form: {
      name: '',
      category: '食品',
      barcode: '',
      buyDate: '',
      expireDate: '',
      remindDays: 3,
      remark: ''
    },
    today: '',
    scanning: false
  },

  onLoad() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    this.setData({
      today: `${year}-${month}-${day}`
    });
    this.loadItems();
  },

  loadItems() {
    const items = wx.getStorageSync('items') || [];
    const processed = items.map(item => ({
      ...item,
      ...this.calcStatus(item.expireDate, item.remindDays || 3)
    }));
    const sorted = this.sortItems(processed);
    this.setData({
      items: sorted,
      ...this.calcStats(sorted)
    });
  },

  saveItems(items) {
    const toSave = items.map(({ status, diffDays, ...rest }) => rest);
    wx.setStorageSync('items', toSave);
    this.loadItems(); 
  },

  calcStatus(expireDate, remindDays) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const expire = new Date(expireDate);
    expire.setHours(0, 0, 0, 0);
    const diffTime = expire.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    let status;
    if (diffDays < 0) status = 'expired';
    else if (diffDays <= remindDays) status = 'warning';
    else status = 'active';
    return { status, diffDays };
  },

  sortItems(items) {
    const order = { expired: 0, warning: 1, active: 2 };
    return items.sort((a, b) => order[a.status] - order[b.status]);
  },

  calcStats(items) {
    const total = items.length;
    const warning = items.filter(i => i.status === 'warning').length;
    const expired = items.filter(i => i.status === 'expired').length;
    return { totalCount: total, warningCount: warning, expiredCount: expired };
  },

  onCategoryTap(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({ currentCategory: category }, () => {
      this.loadItems(); // 重新加载并筛选
    });
  },

  // 在 loadItems 中增加筛选逻辑
  loadItems() {
    const allItems = wx.getStorageSync('items') || [];
    let filtered = allItems;
    if (this.data.currentCategory !== '全部') {
      filtered = allItems.filter(item => item.category === this.data.currentCategory);
    }
    const processed = filtered.map(item => ({
      ...item,
      ...this.calcStatus(item.expireDate, item.remindDays || 3)
    }));
    const sorted = this.sortItems(processed);
    this.setData({
      items: sorted,
      ...this.calcStats(sorted)
    });
  },

  handleScan() {
    wx.scanCode({
      onlyFromCamera: true,
      scanType: ['barCode'],
      success: (res) => {
        this.setData({
          'form.barcode': res.result,
          showModal: true
        });
        wx.showToast({ title: '扫码成功', icon: 'success' });
      },
      fail: () => {
        wx.showToast({ title: '扫码取消', icon: 'none' });
      }
    });
  },

  showAddModal() {
    this.setData({
      showModal: true,
      isEdit: false,
      editId: null,
      form: {
        name: '',
        category: '食品',
        barcode: '',
        buyDate: this.data.today,
        expireDate: this.data.today,
        remindDays: 3,
        remark: ''
      }
    });
  },

  closeModal() {
    this.setData({ showModal: false });
  },

  onFormInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({
      [`form.${field}`]: e.detail.value
    });
  },

  onDateChange(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({
      [`form.${field}`]: e.detail.value
    });
  },

  onRemindDaysChange(e) {
    this.setData({
      'form.remindDays': parseInt(e.detail.value)
    });
  },

  submitForm() {
    const { form, isEdit, editId } = this.data;
    if (!form.name || !form.expireDate) {
      wx.showToast({ title: '请填写名称和到期日期', icon: 'none' });
      return;
    }
    const items = wx.getStorageSync('items') || [];
    if (isEdit) {
      const index = items.findIndex(item => item.id === editId);
      if (index > -1) {
        items[index] = { ...items[index], ...form };
      }
    } else {
      const newItem = {
        id: Date.now(),
        ...form
      };
      items.push(newItem);
    }
    wx.setStorageSync('items', items);
    this.closeModal();
    this.loadItems();
    wx.showToast({ title: isEdit ? '修改成功' : '添加成功', icon: 'success' });
  },

  editItem(e) {
    const id = e.currentTarget.dataset.id;
    const items = wx.getStorageSync('items') || [];
    const item = items.find(i => i.id === id);
    if (item) {
      this.setData({
        showModal: true,
        isEdit: true,
        editId: id,
        form: {
          name: item.name,
          category: item.category,
          barcode: item.barcode || '',
          buyDate: item.buyDate || '',
          expireDate: item.expireDate,
          remindDays: item.remindDays || 3,
          remark: item.remark || ''
        }
      });
    }
  },

  deleteItem(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该物品吗？',
      success: (res) => {
        if (res.confirm) {
          let items = wx.getStorageSync('items') || [];
          items = items.filter(item => item.id !== id);
          wx.setStorageSync('items', items);
          this.loadItems();
          wx.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  }
});