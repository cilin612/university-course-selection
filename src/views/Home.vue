<template>
  <div class="home-page">
    <!-- 蓝色Banner区域 -->
    <div class="home-banner">
      <div class="banner-decor">
        <span class="decor-dot d1"></span>
        <span class="decor-dot d2"></span>
        <span class="decor-dot d3"></span>
        <span class="decor-dot d4"></span>
      </div>
      <div class="banner-inner">
        <!-- 右上角用户信息 -->
        <div class="banner-top-right">
          <template v-if="currentUser">
            <span class="banner-user-name">{{ currentUser.name }}</span>
            <span class="banner-user-id">{{ currentUser.studentId }}</span>
          </template>
          <template v-else>
            <span class="banner-user-name banner-unlogin">未登录</span>
          </template>
        </div>

        <!-- 主标题 -->
        <div class="banner-main">
          <div class="banner-icon-box">
            <el-icon :size="48"><School /></el-icon>
          </div>
          <h1 class="banner-title">广东财经大学在线选课系统</h1>
          <p class="banner-desc">高效选课 · 智能排课 · 轻松规划学业</p>
        </div>

        <!-- 底部信息栏 -->
        <div class="banner-bottom">
          <div class="banner-notice">
            <el-icon :size="18"><Bell /></el-icon>
            <marquee behavior="scroll" direction="left" scrollamount="3">
              选课须知：本学期选课时间为6月1日 - 8月15日，学分上限32分，同时间段不可重复选课。请同学们合理规划课程安排，按时完成选课！
            </marquee>
          </div>
          <div class="banner-countdown">
            <span class="cd-label">距选课结束</span>
            <span class="cd-time">{{ countdown }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 核心功能卡片（4个） -->
    <el-row :gutter="20" class="feature-row">
      <el-col :xs="12" :sm="12" :md="8" :lg="6" v-for="feat in features" :key="feat.title">
        <div class="feature-card" @click="feat.onClick">
          <div class="feat-icon-circle" :style="{ background: feat.bg }">
            <el-icon :size="26" :color="feat.color"><component :is="feat.icon" /></el-icon>
          </div>
          <h3 class="feat-name">{{ feat.title }}</h3>
          <p class="feat-desc">{{ feat.desc }}</p>
        </div>
      </el-col>
    </el-row>

    <!-- 选课公告栏 -->
    <el-card class="page-card notice-panel" shadow="hover">
      <template #header>
        <div class="notice-panel-header">
          <el-icon :size="20" color="#E6A23C"><Bell /></el-icon>
          <span class="panel-title">选课公告</span>
        </div>
      </template>
      <div class="notice-items">
        <div class="notice-row" v-for="item in notices" :key="item.id">
          <span class="notice-type-tag" :class="item.type">{{ item.tag }}</span>
          <span class="notice-text">{{ item.content }}</span>
          <span class="notice-date">{{ item.time }}</span>
        </div>
      </div>
    </el-card>

    <!-- 快速操作区 -->
    <el-card class="page-card">
      <div class="quick-actions">
        <template v-if="currentUser">
          <el-button type="primary" size="large" :icon="Search" @click="$router.push('/courses')">立即选课</el-button>
          <el-button size="large" :icon="Calendar" @click="$router.push('/timetable')">查看课表</el-button>
        </template>
        <template v-else>
          <el-alert title="请先登录" type="warning" description="您需要先登录系统才能进行选课操作" show-icon :closable="false" class="mb-16" />
          <el-button type="primary" size="large" @click="$router.push('/profile')">前往登录</el-button>
        </template>
      </div>
    </el-card>

    <!-- 选课流程指引 -->
    <el-card class="page-card">
      <template #header>
        <span class="card-header-title">选课流程指引</span>
      </template>
      <el-steps :active="currentUser ? 1 : 0" align-center>
        <el-step title="登录系统" description="进入个人中心完成登录" />
        <el-step title="浏览课程" description="查看全部课程列表与详情" />
        <el-step title="选择课程" description="确认选课，系统自动冲突检测" />
        <el-step title="查看课表" description="课表可视化展示已选课程" />
      </el-steps>
    </el-card>

    <!-- 选课须知弹窗 -->
    <el-dialog v-model="showNotice" title="选课须知" width="560px" :close-on-click-modal="false" :show-close="noticeAgreed">
      <div class="notice-content">
        <h4>欢迎使用广东财经大学在线选课系统</h4>
        <ul>
          <li>本学期选课时间为 <strong>6月1日 - 8月15日</strong>，请在此期间完成选课操作。</li>
          <li>每位学生选课 <strong>学分上限为 32 分</strong>，超出将无法继续选课。</li>
          <li>同一时间段 <strong>不可重复选择多门课程</strong>，系统将自动进行冲突检测。</li>
          <li>选课结果以系统最终提交为准，请在提交后核对自己的课表。</li>
          <li>如有疑问请联系教务处：<strong>020-8409 6899</strong></li>
        </ul>
      </div>
      <template #footer>
        <el-checkbox v-model="noticeAgreed">我已阅读并知晓以上内容</el-checkbox>
        <el-button type="primary" :disabled="!noticeAgreed" @click="closeNotice" style="margin-left: 12px;">
          确认并进入
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, inject, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Search, Calendar, Reading, Collection, User, Bell, School
} from '@element-plus/icons-vue'

const router = useRouter()
const currentUser = inject('currentUser')

// ===== 核心功能卡片（4个：合并课程浏览+详情，移除冲突检测） =====
const features = [
  {
    title: '课程浏览',
    desc: '多类型筛选，查看课程详情与冲突',
    icon: Reading,
    color: '#409EFF',
    bg: 'rgba(64,158,255,0.08)',
    onClick: () => router.push('/courses')
  },
  {
    title: '我的课表',
    desc: '可视化课表，冲突自动标记',
    icon: Calendar,
    color: '#67C23A',
    bg: 'rgba(103,194,58,0.08)',
    onClick: () => router.push('/timetable')
  },
  {
    title: '选课记录',
    desc: '已选课程管理，支持退课',
    icon: Collection,
    color: '#F56C6C',
    bg: 'rgba(245,108,108,0.08)',
    onClick: () => router.push('/records')
  },
  {
    title: '个人中心',
    desc: '信息管理，登录与注册',
    icon: User,
    color: '#409EFF',
    bg: 'rgba(64,158,255,0.08)',
    onClick: () => router.push('/profile')
  }
]

// ===== 选课须知弹窗 =====（仅第一次登录弹出，永久记住）
const showNotice = ref(false)
const noticeAgreed = ref(false)

function closeNotice() {
  showNotice.value = false
  localStorage.setItem('noticeSeen', 'true')
}

// ===== 选课倒计时 =====
const countdown = ref('')
let timer = null

function updateCountdown() {
  const end = new Date('2026-08-15T23:59:59')
  const now = new Date()
  const diff = end - now
  if (diff <= 0) {
    countdown.value = '已结束'
    if (timer) clearInterval(timer)
    return
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const secs = Math.floor((diff % (1000 * 60)) / 1000)
  countdown.value = `${days}天 ${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

onMounted(() => {
  updateCountdown()
  timer = setInterval(updateCountdown, 1000)
})

// 登录后自动弹出选课须知（仅首次登录弹出，已看过的永久不再弹）
watch(currentUser, async (newVal) => {
  if (newVal && !localStorage.getItem('noticeSeen')) {
    await nextTick() // 等待 DOM 渲染完成
    showNotice.value = true
  }
}, { immediate: true })

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

// ===== 选课公告 =====
const notices = [
  {
    id: 1,
    tag: '重要',
    type: 'important',
    content: '本学期选课时间为6月1日 - 8月15日，请同学们在规定时间内完成选课操作。',
    time: '2026-02-20'
  },
  {
    id: 2,
    tag: '通知',
    type: 'info',
    content: '通识课选课名额已扩充，部分热门课程新增开课班级，欢迎同学们选择。',
    time: '2026-02-22'
  },
  {
    id: 3,
    tag: '提醒',
    type: 'warn',
    content: '请同学们在选课前仔细阅读课程简介，了解课程框架与授课内容，合理规划个人课表。',
    time: '2026-02-24'
  },
  {
    id: 4,
    tag: '公告',
    type: 'info',
    content: '本学期新增思政课模块，共开设13门思政课程，涵盖马克思主义理论、党史国史等核心内容。',
    time: '2026-02-18'
  }
]
</script>

<style scoped>
.home-page {
  max-width: 1200px;
  margin: 0 auto;
}

/* ===== 蓝色Banner ===== */
.home-banner {
  position: relative;
  background:
    radial-gradient(ellipse at 30% 20%, rgba(120,180,230,0.25) 0%, transparent 60%),
    radial-gradient(ellipse at 70% 80%, rgba(60,120,200,0.2) 0%, transparent 50%),
    linear-gradient(135deg, #1a3c62 0%, #285189 25%, #3b6ea8 50%, #508ac4 75%, #68a3db 100%);
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 24px;
  box-shadow: 0 4px 24px rgba(45, 140, 240, 0.3);
}
.home-banner::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(255,255,255,0.015) 40px, rgba(255,255,255,0.015) 41px),
    repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(255,255,255,0.015) 40px, rgba(255,255,255,0.015) 41px);
  pointer-events: none;
  z-index: 1;
}

.banner-decor {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.decor-dot {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.04);
}

.d1 { width: 180px; height: 180px; top: -60px; right: -50px; }
.d2 { width: 100px; height: 100px; bottom: -30px; left: 10%; }
.d3 { width: 60px; height: 60px; top: 40%; right: 20%; }
.d4 { width: 40px; height: 40px; top: 20%; left: 30%; }

.banner-inner {
  position: relative;
  padding: 24px 32px 16px;
  z-index: 1;
}

/* 右上角用户信息 */
.banner-top-right {
  position: absolute;
  top: 20px;
  right: 32px;
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(6px);
  border-radius: 24px;
  padding: 5px 14px;
}

.banner-user-name {
  color: #fff;
  font-weight: 500;
  font-size: 14px;
}

.banner-user-id {
  color: rgba(255, 255, 255, 0.75);
  font-size: 14px;
}

.banner-unlogin {
  opacity: 0.7;
}

/* 主标题 */
.banner-main {
  text-align: center;
  padding: 30px 0 24px;
}

.banner-icon-box {
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 12px;
}

.banner-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 30px;
  color: #fff;
  font-weight: 900;
  letter-spacing: 2px;
  margin: 0 0 8px;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.banner-desc {
  font-size: 16px;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.82);
  margin: 0;
  letter-spacing: 4px;
}

/* 底部信息栏 */
.banner-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0 4px;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
}

.banner-notice {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.85);
  flex: 1;
  min-width: 0;
  font-size: 14px;
  overflow: hidden;
}

.banner-notice marquee {
  flex: 1;
  min-width: 0;
}

.banner-countdown {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  padding: 8px 16px;
  white-space: nowrap;
}

.cd-label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

.cd-time {
  color: #FFD666;
  font-weight: 500;
  font-size: 14px;
}

/* ===== 核心功能卡片 ===== */
.feature-row {
  margin-bottom: 28px;
}

.feature-card {
  text-align: center;
  cursor: pointer;
  background: #f7f8fa;
  border-radius: 14px;
  padding: 28px 12px 22px;
  margin-bottom: 24px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

.feature-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
}

.feat-icon-circle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  margin-bottom: 12px;
}

.feat-name {
  font-size: 17px;
  font-weight: 700;
  color: #303133;
  margin: 0 0 6px;
}

.feat-desc {
  font-size: 13px;
  color: #555;
  margin: 0;
  line-height: 1.4;
}

/* ===== 选课公告 ===== */
.notice-panel {
  margin-bottom: 20px;
}

.notice-panel-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel-title {
  font-size: 17px;
  font-weight: 700;
  color: #303133;
}

.notice-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notice-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: #fafbfc;
  border-radius: 8px;
  border-left: 3px solid #E6A23C;
  transition: background 0.2s;
}

.notice-row:hover {
  background: #f0f5ff;
}

.notice-type-tag {
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 700;
  padding: 2px 10px;
  border-radius: 10px;
  white-space: nowrap;
}

.notice-type-tag.important {
  background: #fef0f0;
  color: #F56C6C;
}

.notice-type-tag.info {
  background: #ecf5ff;
  color: #409EFF;
}

.notice-type-tag.warn {
  background: #fdf6ec;
  color: #E6A23C;
}

.notice-text {
  flex: 1;
  font-size: 14px;
  color: #555;
  line-height: 1.5;
}

.notice-date {
  flex-shrink: 0;
  font-size: 12px;
  color: #999;
}

/* ===== 快速操作 ===== */
.quick-actions {
  text-align: center;
  padding: 8px 0;
}

.quick-actions .el-button + .el-button {
  margin-left: 12px;
}

.mb-16 {
  margin-bottom: 16px;
}

.card-header-title {
  font-size: 17px;
  font-weight: 500;
}

/* ===== 响应式适配 ===== */
@media screen and (max-width: 768px) {
  .banner-inner {
    padding: 20px 16px 12px;
  }
  .banner-top-right {
    position: static;
    justify-content: center;
    margin-bottom: 16px;
  }
  .banner-title {
    font-size: 22px;
  }
  .banner-desc {
    font-size: 13px;
    letter-spacing: 2px;
  }
  .banner-main {
    padding: 16px 0 16px;
  }
  .banner-bottom {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  .banner-countdown {
    justify-content: center;
  }
}

@media screen and (max-width: 480px) {
  .home-page {
    padding: 0;
  }
  .banner-inner {
    padding: 16px 12px 10px;
  }
  .banner-title {
    font-size: 18px;
  }
  .notice-row {
    flex-wrap: wrap;
  }
  .notice-date {
    margin-left: auto;
  }
}

/* ===== 选课须知弹窗 ===== */
:deep(.el-dialog) {
  border-radius: 16px !important;
  overflow: hidden;
}
:deep(.el-dialog__header) {
  padding: 24px 28px 16px;
  border-bottom: 1px solid #f0f0f0;
}
:deep(.el-dialog__title) {
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}
:deep(.el-dialog__body) {
  padding: 20px 28px 16px;
}
:deep(.el-dialog__footer) {
  padding: 12px 28px 20px;
  border-top: 1px solid #f0f0f0;
}
.notice-content h4 {
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 16px;
  font-weight: 600;
  color: #1a3a5c;
  margin: 0 0 14px;
}
.notice-content ul {
  padding-left: 20px;
  margin: 0;
}
.notice-content li {
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 14px;
  color: #555;
  line-height: 2.2;
  list-style: disc;
}
.notice-content li::marker {
  color: #409EFF;
}
</style>
