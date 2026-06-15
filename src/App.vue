<template>
  <!-- 全局布局：左侧侧边栏导航 + 顶部导航栏 + 主内容区 -->
  <el-container class="app-container">
    <!-- 左侧侧边栏导航 -->
    <el-aside width="220px" class="app-aside">
      <div class="logo-area">
        <el-icon :size="28"><School /></el-icon>
        <span class="logo-text">在线选课系统</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        router
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#ffffff"
        class="side-menu"
      >
        <el-menu-item index="/">
          <el-icon><HomeFilled /></el-icon>
          <span>首页</span>
        </el-menu-item>
        <el-menu-item index="/courses">
          <el-icon><Reading /></el-icon>
          <span>课程列表</span>
        </el-menu-item>
        <el-menu-item index="/timetable">
          <el-icon><Calendar /></el-icon>
          <span>我的课表</span>
        </el-menu-item>
        <el-menu-item index="/records">
          <el-icon><Collection /></el-icon>
          <span>选课记录</span>
        </el-menu-item>
        <el-menu-item index="/guide">
          <el-icon><Guide /></el-icon>
          <span>操作指南</span>
        </el-menu-item>
        <el-menu-item index="/profile">
          <el-icon><UserFilled /></el-icon>
          <span>个人中心</span>
        </el-menu-item>
      </el-menu>

      <!-- 菜单下方系统信息 -->
      <div class="aside-footer">
        <div class="aside-version">系统版本 V2.3.1</div>
        <div class="aside-support">技术支持：广东财经大学信息技术部</div>
        <div class="aside-phone">咨询：020-8409 6899</div>
      </div>
    </el-aside>

    <el-container>
      <!-- 顶部导航栏 -->
      <el-header class="app-header">
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="currentRouteName && route.path !== '/'">{{ currentRouteName }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <!-- 通知红点 + 消息弹窗 -->
          <el-popover placement="bottom" :width="320" trigger="click" popper-class="notify-popover" @show="markAllRead">
            <template #reference>
              <el-badge :value="unreadCount" :hidden="unreadCount === 0" :max="99" class="header-badge">
                <el-icon :size="20" class="header-icon-btn"><Bell /></el-icon>
              </el-badge>
            </template>
            <div class="notify-list">
              <div v-for="msg in messages" :key="msg.id" class="notify-item" :class="{ unread: !msg.read }">
                <div class="notify-top">
                  <span class="notify-tag" :class="msg.type">{{ msg.tag }}</span>
                  <span class="notify-time">{{ msg.time }}</span>
                </div>
                <p class="notify-text">{{ msg.content }}</p>
              </div>
            </div>
          </el-popover>

          <template v-if="currentUser">
            <el-tag type="success" effect="plain" size="small">
              <el-icon><User /></el-icon>
              {{ currentUser.name }}
            </el-tag>
            <span class="header-student-id">{{ currentUser.studentId }}</span>
            <el-button @click="logout" type="danger" text size="small">退出登录</el-button>
          </template>
          <template v-else>
            <el-tag type="info" effect="plain" size="small">未登录</el-tag>
          </template>
        </div>
      </el-header>

      <!-- 主内容区 -->
      <el-main class="app-main">
        <router-view />
        <div class="global-footer">
          <span>版权 © 广东财经大学教务处 2026 All Rights Reserved</span>
        </div>
      </el-main>

      <!-- 回到顶部 -->
      <el-backtop target=".app-main" :right="40" :bottom="40" />

      <!-- 右下角悬浮按钮 -->
      <div class="floating-btns">
        <div class="float-btn" @click="showHelpDownload = true">
          <el-icon :size="18"><Download /></el-icon>
          <span>帮助文档</span>
        </div>
        <div class="float-btn" @click="showService = true">
          <el-icon :size="18"><Service /></el-icon>
          <span>在线客服</span>
        </div>
      </div>

      <!-- 在线客服弹窗 -->
      <el-dialog v-model="showService" title="在线客服" width="420px" :close-on-click-modal="false">
        <div class="service-body">
          <p>您好！广东财经大学教务处竭诚为您服务。</p>
          <p>选课咨询电话：<strong>020-8409 6899</strong></p>
          <p>工作时间：周一至周五 9:00-17:30</p>
          <p>在线答疑：course@guangjc.edu.cn</p>
        </div>
      </el-dialog>

      <!-- 帮助文档下载弹窗 -->
      <el-dialog v-model="showHelpDownload" title="选课帮助文档" width="400px" :close-on-click-modal="false">
        <div class="help-doc-list">
          <div class="help-doc-item" v-for="doc in helpDocs" :key="doc.name">
            <el-icon color="#409EFF" :size="18"><Document /></el-icon>
            <span>{{ doc.name }}</span>
            <el-button type="primary" text size="small">下载</el-button>
          </div>
        </div>
      </el-dialog>

      <!-- 选课操作指南弹窗 -->
      <el-dialog v-model="showGuide" title="选课操作指南" width="500px" :close-on-click-modal="false">
        <div class="guide-steps">
          <div class="guide-step" v-for="(step, i) in guideSteps" :key="i">
            <div class="step-num">{{ i + 1 }}</div>
            <div class="step-body">
              <h4>{{ step.title }}</h4>
              <p>{{ step.desc }}</p>
            </div>
          </div>
        </div>
      </el-dialog>

      <!-- 常见问题解答弹窗 -->
      <el-dialog v-model="showFaq" title="常见问题解答" width="500px" :close-on-click-modal="false">
        <div class="faq-list">
          <div class="faq-item" v-for="(q, i) in faqList" :key="i">
            <p class="faq-q">{{ i + 1 }}. {{ q.q }}</p>
            <p class="faq-a">{{ q.a }}</p>
          </div>
        </div>
      </el-dialog>
    </el-container>
  </el-container>
</template>

<script setup>
/**
 * 根组件 App.vue
 * 功能：
 * 1. 左侧侧边栏导航 + 顶部导航栏布局
 * 2. 使用provide/inject提供全局状态：currentUser、selectedCourses
 * 3. 提供全局方法：login、logout、addCourse、removeCourse
 * 4. onMounted钩子中从localStorage恢复全局状态
 *
 * 对应论文：全局状态管理与页面刷新数据恢复的实现
 */
import { ref, computed, provide, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Bell, QuestionFilled, Document, Guide, VideoPlay, Download, Service } from '@element-plus/icons-vue'
import { getCurrentUser, setCurrentUser, clearCurrentUser, getSelectedCourseIds, setSelectedCourseIds, getSelectedCourseTimestamps, setSelectedCourseTimestamps, removeCourseTimestamp } from '@/utils/storage'
import { useCourseStore } from '@/utils/courseStore'

const route = useRoute()
const router = useRouter()

const { findByIds, enrollCourse, dropCourse: dropCourseQuota } = useCourseStore()

// 全局响应式状态
const currentUser = ref(null)
const selectedCourseIds = ref([])

// 根据selectedCourseIds计算出完整的课程对象数组
const selectedCourses = computed(() => {
  return findByIds(selectedCourseIds.value)
})

// 当前激活的菜单项
const activeMenu = computed(() => route.path)

// 当前路由名称
const currentRouteName = computed(() => {
  const metaTitle = route.meta?.title
  return metaTitle || ''
})

// ===== 通知消息 =====
const messages = ref([
  { id: 1, tag: '通知', type: 'info', content: '选课系统已开放，选课时间为6月1日-8月15日，请合理安排选课计划。', time: '06-01', read: false },
  { id: 2, tag: '提醒', type: 'warn', content: '您的学分统计显示已选20学分，距离上限32分还有12分可选。', time: '06-03', read: false },
  { id: 3, tag: '重要', type: 'important', content: '部分热门课程名额紧张，请尽快完成选课确认。', time: '06-04', read: false },
])

const unreadCount = computed(() => messages.value.filter(m => !m.read).length)

// 打开通知弹窗时标记所有为已读，小红点消失
function markAllRead() {
  messages.value.forEach(m => { m.read = true })
}

// ===== 帮助入口 =====
const showGuide = ref(false)
const showFaq = ref(false)

const guideSteps = [
  { title: '登录系统', desc: '进入个人中心页面，输入学号和密码完成登录。' },
  { title: '浏览课程', desc: '在课程列表页按类别、教师、时间筛选，查看课程详情与冲突情况。' },
  { title: '选择课程', desc: '点击课程详情中的「选课」按钮，系统自动检测时间冲突与学分上限。' },
  { title: '查看课表', desc: '进入我的课表页面，以可视化方式查看一周课程安排。' },
]

const faqList = [
  { q: '选课学分上限是多少？', a: '每位学生选课学分上限为32分，超出后将无法继续选课。' },
  { q: '同一时间段可以选多门课吗？', a: '不可以。同一时间段只能选择一门课程，系统会自动检测并提示冲突。' },
  { q: '退课后名额会恢复吗？', a: '会的。退课后对应课程名额立即恢复，其他同学可以继续选择该课程。' },
  { q: '选课后如何查看课表？', a: '点击左侧「我的课表」菜单，或在首页点击「我的课表」卡片即可查看。' },
]

// ===== 悬浮按钮 =====
const showService = ref(false)
const showHelpDownload = ref(false)
const helpDocs = [
  { name: '选课操作手册.pdf' },
  { name: '系统使用指南.docx' },
  { name: '常见问题FAQ.pdf' },
]

/**
 * 全局登录方法
 * 登录成功后存储用户信息到localStorage，并加载该用户的选课数据
 * @param {Object} user - 用户信息 { userId, name, studentId }
 */
function login(user) {
  currentUser.value = user
  setCurrentUser(user)
  // 加载该用户的选课数据
  selectedCourseIds.value = getSelectedCourseIds(user.userId)
  const timestamps = getSelectedCourseTimestamps(user.userId)
  // timestamps 在 App 层维护为全局状态供子组件读取
  // 此处不做额外处理，子组件通过 storage 函数按 userId 读取
}

/**
 * 全局退出方法
 * 清除当前用户状态，选课数据保留在 localStorage（按用户隔离）
 */
function logout() {
  currentUser.value = null
  selectedCourseIds.value = []
  clearCurrentUser()
  router.push('/')
}

/**
 * 全局添加课程方法（选课）
 * 冲突检测通过后调用，更新localStorage和全局状态
 * @param {number} courseId - 课程ID
 */
function addCourse(courseId) {
  if (!currentUser.value) return
  // 检查选课截止日期（8月15日）
  const now = new Date()
  const deadline = new Date(now.getFullYear(), 7, 15) // 8月15日
  if (now > deadline) {
    ElMessage.warning('选课已截止（8月15日），无法选课')
    return
  }
  if (!selectedCourseIds.value.includes(courseId)) {
    selectedCourseIds.value = [...selectedCourseIds.value, courseId]
    setSelectedCourseIds(currentUser.value.userId, selectedCourseIds.value)
    // 记录选课时间
    const timestamps = getSelectedCourseTimestamps(currentUser.value.userId)
    timestamps[courseId] = Date.now()
    setSelectedCourseTimestamps(currentUser.value.userId, timestamps)
    // 名额减1
    enrollCourse(courseId)
  }
}

/**
 * 全局移除课程方法（退课）
 * 更新localStorage和全局状态，名额加1
 * @param {number} courseId - 课程ID
 */
function removeCourse(courseId) {
  if (!currentUser.value) return
  selectedCourseIds.value = selectedCourseIds.value.filter(id => id !== courseId)
  setSelectedCourseIds(currentUser.value.userId, selectedCourseIds.value)
  // 清除选课时间
  removeCourseTimestamp(currentUser.value.userId, courseId)
  // 名额加1
  dropCourseQuota(courseId)
}

// 通过provide向子组件注入全局状态和方法
provide('currentUser', currentUser)
provide('selectedCourses', selectedCourses)
provide('selectedCourseIds', selectedCourseIds)
provide('login', login)
provide('logout', logout)
provide('addCourse', addCourse)
provide('removeCourse', removeCourse)

// onMounted钩子：每次打开页面均为未登录状态，需用户手动登录
onMounted(() => {
  // 清除之前的登录状态，确保每次打开都是未登录
  clearCurrentUser()
  currentUser.value = null
  selectedCourseIds.value = []
})
</script>

<style>
/* 全局样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', 'Noto Sans SC', sans-serif;
  font-size: 14px;
  line-height: 1.62;
  color: #303133;
  background-color: #f0f2f5;
}

#app {
  height: 100vh;
}

/* 布局样式 */
.app-container {
  height: 100vh;
}

.app-aside {
  position: relative;
  background-color: #304156;
  overflow-y: auto;
  box-shadow: 2px 0 6px rgba(0, 0, 0, 0.1);
}

.logo-area {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px 0;
  color: #ffffff;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo-text {
  font-family: 'Noto Serif SC', serif;
  font-size: 18px;
  font-weight: 700;
  white-space: nowrap;
}

.side-menu {
  border-right: none;
}

/* 侧边导航项统一样式 */
.side-menu :deep(.el-menu-item) {
  font-size: 18px;
  font-family: 'Noto Sans SC', sans-serif;
  height: 52px;
  line-height: 52px;
  color: #bfcbd9;
  padding-left: 24px !important;
  border-left: 3px solid transparent;
  transition: background 0.2s, color 0.2s, border-color 0.2s;
}

.side-menu :deep(.el-menu-item .el-icon) {
  color: #bfcbd9;
  font-size: 20px;
  margin-right: 14px;
}

/* hover 整行微亮 */
.side-menu :deep(.el-menu-item:hover) {
  background-color: rgba(45, 140, 240, 0.12) !important;
  color: #ffffff;
}

/* 选中：深蓝底色 + 左侧竖高亮条 + 白色文字 */
.side-menu :deep(.el-menu-item.is-active) {
  background-color: #263445 !important;
  color: #ffffff;
  border-left-color: #409EFF;
}

.side-menu :deep(.el-menu-item.is-active .el-icon) {
  color: #409EFF;
}

/* 侧边栏底部信息 */
.aside-footer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  text-align: center;
}
.aside-version {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.5);
  margin-bottom: 4px;
}
.aside-support {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.35);
  margin-bottom: 4px;
}
.aside-phone {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.45);
  letter-spacing: 0.5px;
}

.app-header {
  background-color: #ffffff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 56px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

.header-left {
  display: flex;
  align-items: center;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}

.header-student-id {
  font-size: 14px;
  color: #909399;
}

/* 通知与帮助图标 */
.header-icon-btn {
  cursor: pointer;
  color: #606266;
  transition: color 0.2s;
}
.header-icon-btn:hover {
  color: #409EFF;
}
.header-badge {
  line-height: 1;
}
.header-divider {
  width: 1px;
  height: 20px;
  background: #e0e0e0;
  margin: 0 4px;
}

.app-main {
  background-color: #f0f2f5;
  padding: 20px;
  min-height: calc(100vh - 56px);
  overflow-y: auto;
}

/* 统一卡片样式 */
.page-card {
  border-radius: 6px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

/* 统一按钮样式 */
.el-button {
  border-radius: 6px;
  transition: transform 0.2s;
}

.el-button:active {
  transform: scale(0.95);
}

/* 表格hover效果 */
.el-table__row:hover {
  cursor: pointer;
}

/* 全局页脚 */
.global-footer {
  text-align: center;
  padding: 20px 0 8px;
  font-size: 12px;
  color: #b0b4bb;
}

/* 可点击元素样式 */
.clickable {
  cursor: pointer;
}

/* 响应式适配 */
@media screen and (max-width: 768px) {
  .app-aside {
    width: 160px !important;
  }
  .logo-text {
    font-size: 14px;
  }
  .app-header {
    padding: 0 12px;
  }
  .app-main {
    padding: 12px;
  }
}

@media screen and (max-width: 480px) {
  .app-aside {
    width: 120px !important;
  }
  .logo-text {
    font-size: 12px;
  }
  .header-student-id {
    display: none;
  }
}

/* 通知弹窗 */
.notify-list {
  max-height: 280px;
  overflow-y: auto;
}
.notify-item {
  padding: 10px 12px;
  border-bottom: 1px solid #f5f5f5;
  cursor: default;
}
.notify-item:last-child {
  border-bottom: none;
}
.notify-item.unread {
  background: #f0f7ff;
}
.notify-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}
.notify-tag {
  font-size: 11px;
  font-weight: 700;
  padding: 1px 8px;
  border-radius: 8px;
}
.notify-tag.info { background: #ecf5ff; color: #409EFF; }
.notify-tag.warn { background: #fdf6ec; color: #E6A23C; }
.notify-tag.important { background: #fef0f0; color: #F56C6C; }
.notify-time {
  font-size: 11px;
  color: #c0c4cc;
}
.notify-text {
  font-size: 13px;
  color: #555;
  line-height: 1.5;
  margin: 0;
}

/* 帮助弹窗 */
.help-list {
  display: flex;
  flex-direction: column;
}
.help-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  cursor: pointer;
  border-radius: 6px;
  font-size: 14px;
  color: #303133;
  transition: background 0.2s;
}
.help-item:hover {
  background: #f5f7fa;
}

/* 右下角悬浮按钮 */
.floating-btns {
  position: fixed;
  right: 16px;
  bottom: 120px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 999;
}
.float-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 12px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  font-size: 11px;
  color: #606266;
  transition: transform 0.2s, box-shadow 0.2s;
}
.float-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  color: #409EFF;
}

/* 客服/帮助弹窗 */
.service-body p {
  font-size: 14px;
  color: #555;
  line-height: 2;
  margin: 0;
}
.help-doc-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.help-doc-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: #f8f9fb;
  border-radius: 8px;
}
.help-doc-item span {
  flex: 1;
  font-size: 14px;
  color: #303133;
}

/* 选课操作指南 */
.guide-steps {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.guide-step {
  display: flex;
  gap: 14px;
  align-items: flex-start;
}
.step-num {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #409EFF;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.step-body h4 {
  font-size: 15px;
  color: #303133;
  margin: 0 0 4px;
}
.step-body p {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
  margin: 0;
}

/* 常见问题解答 */
.faq-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.faq-q {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 4px;
}
.faq-a {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
  margin: 0;
  padding-left: 8px;
  border-left: 3px solid #409EFF;
}
</style>
