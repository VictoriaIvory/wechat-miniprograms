// pages/project2/index.js
Page({
  data: {
    inputValue: '',
    taskList: [],       // 原始完整数据
    filteredList: [],   // 用于页面渲染的筛选后数据
    progress: '0%',
    hasCompleted: false,
    isMoving: false,    // 防止滑动时误触点击
    
    // 交互状态
    selectedTag: '',        // 添加任务时选中的标签
    currentFilterTag: '',   // 列表筛选选中的标签（空字符串代表全部）
    selectedPriority: '中', // 添加任务时选中的优先级

    // 配置项
    tags: [
      { name: '工作', color: '#e6f7ff', textColor: '#1890ff' },
      { name: '生活', color: '#f6ffed', textColor: '#52c41a' },
      { name: '学习', color: '#fff7e6', textColor: '#fa8c16' },
      { name: '紧急', color: '#fff1f0', textColor: '#f5222d' }
    ],
    priorities: [
      { name: '高', color: '#ff4d4f' },
      { name: '中', color: '#faad14' },
      { name: '低', color: '#52c41a' }
    ]
  },

  onLoad() {
    this.loadTasks();
  },

  // --- 数据加载与保存 ---

  loadTasks() {
    try {
      const tasks = wx.getStorageSync('my_task_list');
      if (tasks && Array.isArray(tasks) && tasks.length > 0) {
        // 恢复数据时补充样式配置
        const restoredTasks = this.enrichTaskStyles(tasks);
        this.setData({ taskList: restoredTasks });
        this.applyFilter(); // 加载后立即应用筛选和排序
        this.calculateProgress();
      } else {
        // 无数据时清空列表
        this.setData({ taskList: [], filteredList: [] });
      }
    } catch (e) {
      console.error('读取本地缓存失败', e);
    }
  },

  saveTasks() {
    try {
      // 保存时去除临时的样式字段，保持缓存干净
      const tasksToSave = this.data.taskList.map(({ tagColor, textColor, priorityColor, ...rest }) => rest);
      wx.setStorageSync('my_task_list', tasksToSave);
    } catch (e) {
      console.error('保存本地缓存失败', e);
    }
  },

  // 辅助函数：给任务对象补充颜色样式
  enrichTaskStyles(tasks) {
    return tasks.map(task => {
      const tagConfig = this.data.tags.find(t => t.name === task.tag);
      const priConfig = this.data.priorities.find(p => p.name === task.priority);
      return {
        ...task,
        tagColor: tagConfig ? tagConfig.color : '',
        textColor: tagConfig ? tagConfig.textColor : '',
        priorityColor: priConfig ? priConfig.color : ''
      };
    });
  },

  // --- 核心逻辑：排序与筛选 ---

  // 定义优先级权重
  getPriorityWeight(priorityName) {
    const map = { '高': 0, '中': 1, '低': 2 };
    return map[priorityName] !== undefined ? map[priorityName] : 1;
  },

  sortTaskList(list) {
    return [...list].sort((a, b) => {
      // 1. 未完成的任务排在前面
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      
      // 2. 优先级高的排在前面 (高 -> 中 -> 低)
      const priA = this.getPriorityWeight(a.priority);
      const priB = this.getPriorityWeight(b.priority);
      if (priA !== priB) return priA - priB;
      
      // 3. 同优先级按时间倒序 (新的在前)
      return (b.createTime || 0) - (a.createTime || 0);
    });
  },

  applyFilter() {
    let list = this.data.taskList;
    const filterTag = this.data.currentFilterTag;

    // 如果选中了特定标签，进行过滤
    if (filterTag && filterTag !== '全部') {
      list = list.filter(item => item.tag === filterTag);
    }

    // 过滤后进行排序
    const sortedList = this.sortTaskList(list);

    this.setData({ filteredList: sortedList });
  },

  // --- 事件处理：添加任务 ---

  onInput(e) {
    this.setData({ inputValue: e.detail.value });
  },

  selectTag(e) {
    const tagName = e.currentTarget.dataset.name;
    // 再次点击取消选择
    const newTag = this.data.selectedTag === tagName ? '' : tagName;
    this.setData({ selectedTag: newTag });
  },

  selectPriority(e) {
    this.setData({ selectedPriority: e.currentTarget.dataset.name });
  },

  onAdd() {
    const content = this.data.inputValue.trim();
    if (!content) {
      wx.showToast({ title: '请输入内容', icon: 'none' });
      return;
    }

    // ✅ 修复：在这里重新获取配置，防止变量未定义报错
    const tagConfig = this.data.tags.find(t => t.name === this.data.selectedTag);
    const priConfig = this.data.priorities.find(p => p.name === this.data.selectedPriority);

    const newTask = {
      id: Date.now(),
      content: content,
      completed: false,
      x: 0, // 滑动位移
      createTime: Date.now(),
      tag: this.data.selectedTag || '', // 允许无标签
      tagColor: tagConfig ? tagConfig.color : '',
      textColor: tagConfig ? tagConfig.textColor : '',
      priority: this.data.selectedPriority || '中',
      priorityColor: priConfig ? priConfig.color : ''
    };

    // 将新任务加入原始列表
    const newList = [newTask, ...this.data.taskList];
    
    this.setData({
      taskList: newList,
      inputValue: '',
      selectedTag: '',
      selectedPriority: '中'
    }, () => {
      // 添加后重新计算进度、保存、并刷新视图（含筛选排序）
      this.calculateProgress();
      this.saveTasks();
      this.applyFilter(); 
      
      wx.showToast({ title: '添加成功', icon: 'success', duration: 800 });
    });
  },

  // --- 事件处理：列表交互 (点击完成/滑动删除) ---

  toggleTask(e) {
    if (this.data.isMoving) return; // 滑动过程中禁止点击
    
    // ✅ 修复：从 filteredList 获取点击项的 ID，再去 taskList 找真实索引
    const clickIndex = e.currentTarget.dataset.index;
    const targetItem = this.data.filteredList[clickIndex];
    if (!targetItem) return;

    const realIndex = this.data.taskList.findIndex(t => t.id === targetItem.id);
    if (realIndex === -1) return;

    const newList = [...this.data.taskList];
    newList[realIndex] = { 
      ...newList[realIndex], 
      completed: !newList[realIndex].completed, 
      x: 0 // 完成后重置滑动位置
    };

    this.setData({ taskList: newList }, () => {
      this.calculateProgress();
      this.saveTasks();
      this.applyFilter(); // 排序可能会改变位置
    });
  },

  // 触摸相关逻辑
  touchStart(e) {
    const index = e.currentTarget.dataset.index;
    // 注意：这里的 index 是 filteredList 的索引
    const item = this.data.filteredList[index];
    
    this.startX = e.touches[0].clientX; 
    this.currentX = item.x || 0;
    this.currentTouchId = item.id; // ✅ 记录 ID 而不是索引，防止筛选后错位
    this.isMoving = false; 
  },
  
  touchMove(e) {
    if (!this.currentTouchId) return; 
    
    const moveX = e.touches[0].clientX - this.startX;
    let newX = this.currentX + moveX;
    
    // 限制滑动范围：0 到 -120px
    newX = Math.min(0, Math.max(-120, newX));
    
    if (Math.abs(moveX) > 5) {
      this.isMoving = true;
    }

    // ✅ 修复：通过 ID 找到真实列表中的项进行修改
    const realIndex = this.data.taskList.findIndex(t => t.id === this.currentTouchId);
    if (realIndex !== -1) {
      const newList = [...this.data.taskList];
      newList[realIndex].x = newX;
      this.setData({ taskList: newList });
    }
  },

  touchEnd(e) {
    if (!this.currentTouchId) return;

    const realIndex = this.data.taskList.findIndex(t => t.id === this.currentTouchId);
    if (realIndex === -1) return;

    const currentX = this.data.taskList[realIndex].x || 0;
    let finalX = 0; 
    
    // 滑动超过一半则展开删除按钮
    if (currentX < -60) {
      finalX = -120; 
    } 

    const newList = [...this.data.taskList];
    newList[realIndex].x = finalX;
    
    this.setData({ taskList: newList });
    this.currentTouchId = null;
    
    // 延迟解锁点击，防止滑动结束瞬间触发点击
    setTimeout(() => { this.isMoving = false; }, 50);
  },

  onDelete(e) {
    // ✅ 修复：同样基于 ID 查找
    const clickIndex = e.currentTarget.dataset.index;
    const targetItem = this.data.filteredList[clickIndex];
    if (!targetItem) return;

    // 如果没有滑出删除按钮，点击则复位
    if (targetItem.x > -100) {
      this.resetItemPosition(targetItem.id); 
      return;
    }
  
    wx.showModal({
      title: '提示',
      content: '确定要删除这条任务吗？',
      confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          const newList = this.data.taskList.filter(item => item.id !== targetItem.id);
          this.setData({ taskList: newList }, () => {
            this.saveTasks();
            this.calculateProgress();
            this.applyFilter(); // 刷新视图
            wx.showToast({ title: '已删除', icon: 'none' });
          });
        } else {
          this.resetItemPosition(targetItem.id);
        }
      }
    });
  },

  resetItemPosition(id) {
    const realIndex = this.data.taskList.findIndex(t => t.id === id);
    if (realIndex !== -1) {
      const newList = [...this.data.taskList];
      newList[realIndex].x = 0;
      this.setData({ taskList: newList });
    }
  },

  // --- 其他功能 ---

  // 切换顶部筛选标签
  onSelectFilterTag(e) {
    const tag = e.currentTarget.dataset.name;
    // 如果点击当前已选中的标签，则取消筛选（显示全部）
    const newFilter = (this.data.currentFilterTag === tag) ? '' : tag;
    
    this.setData({ currentFilterTag: newFilter });
    this.applyFilter(); 
  },

  clearCompleted() {
    wx.showModal({
      title: '提示',
      content: '确定要清空所有已完成的任务吗？',
      confirmText: '清空',
      confirmColor: '#ff4d4f', 
      success: (res) => {
        if (res.confirm) {
          const newList = this.data.taskList.filter(item => !item.completed);
          this.setData({ taskList: newList }, () => {
            this.calculateProgress();
            this.saveTasks();
            this.applyFilter();
            wx.showToast({ title: '已清空', icon: 'success' });
          });
        }
      }
    });
  },
    
  calculateProgress() {
    const list = this.data.taskList;
    let percentStr = '0%';
    let hasDone = false; 
  
    if (list.length > 0) {
      const completedCount = list.filter(item => item.completed).length;
      const percentNum = Math.round((completedCount / list.length) * 100);
      percentStr = percentNum + '%';
      hasDone = completedCount > 0;
    }
  
    this.setData({ 
      progress: percentStr,
      hasCompleted: hasDone 
    });
  }
})