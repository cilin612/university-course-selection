<template>
  <div class="guide-page">
    <!-- 标题区 -->
    <div class="guide-hero">
      <div class="hero-icon">
        <el-icon :size="30"><Compass /></el-icon>
      </div>
      <h1>选课系统操作指南</h1>
      <p>跟随以下四个步骤，轻松完成选课全流程</p>
      <div class="hero-divider"><span></span><span></span><span></span></div>
    </div>

    <!-- 流程概览 -->
    <div class="section-card flow-section">
      <div class="sc-header">
        <div class="sc-badge-box">01</div>
        <div class="sc-title-group">
          <h2>选课流程</h2>
          <span class="sc-sub">四步走，简单快捷</span>
        </div>
      </div>
      <div class="flow-track">
        <div class="flow-connector"></div>
        <div class="flow-row">
          <div class="flow-node" v-for="(step, i) in flowSteps" :key="i">
            <div class="flow-circle" :class="'c' + (i + 1)">
              <span class="flow-num">{{ i + 1 }}</span>
              <span class="flow-check">✓</span>
            </div>
            <p class="flow-text">{{ step }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 详细步骤 -->
    <div class="section-card">
      <div class="sc-header">
        <div class="sc-badge-box blue">02</div>
        <div class="sc-title-group">
          <h2>详细操作说明</h2>
          <span class="sc-sub">每一步的操作指引与温馨提示</span>
        </div>
      </div>
      <div class="detail-list">
        <div class="detail-card" v-for="(item, i) in details" :key="i">
          <div class="dt-left">
            <div class="dt-num-ring">
              <span>{{ i + 1 }}</span>
            </div>
            <div class="dt-connector" v-if="i < details.length - 1"></div>
          </div>
          <div class="dt-right">
            <div class="dt-card">
              <h3>{{ item.title }}</h3>
              <p>{{ item.desc }}</p>
              <div class="dt-tips">
                <div class="dt-tip" v-for="(tip, j) in item.tips" :key="j">
                  <span class="tip-marker"></span>
                  <span>{{ tip }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 常见问题 -->
    <div class="section-card">
      <div class="sc-header">
        <div class="sc-badge-box amber">03</div>
        <div class="sc-title-group">
          <h2>常见问题解答</h2>
          <span class="sc-sub">您可能关心的选课相关问题</span>
        </div>
      </div>
      <div class="faq-grid">
        <div class="faq-card" v-for="(item, i) in faqs" :key="i">
          <div class="faq-card-head">
            <span class="faq-q-badge">Q{{ i + 1 }}</span>
          </div>
          <p class="faq-card-q">{{ item.q }}</p>
          <div class="faq-card-divider"></div>
          <p class="faq-card-a">{{ item.a }}</p>
        </div>
      </div>
    </div>

    <!-- 联系方式 -->
    <div class="contact-section">
      <div class="contact-card">
        <div class="contact-icon-wrap">
          <el-icon :size="20"><Phone /></el-icon>
        </div>
        <div class="contact-text">
          <span class="contact-label">选课咨询热线</span>
          <span class="contact-phone">020-8409 6899</span>
        </div>
        <span class="contact-note">工作日 9:00 — 17:30</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Phone, Compass } from '@element-plus/icons-vue'

const flowSteps = ['登录系统', '浏览课程', '确认选课', '查看课表']

const details = [
  {
    title: '登录系统',
    desc: '前往个人中心页面，使用学号与密码完成身份认证。登录成功后，系统将加载您已有的选课记录和课表数据。',
    tips: ['如忘记密码请联系教务处重置', '浏览器会保存登录状态，刷新页面无需重新登录']
  },
  {
    title: '浏览与筛选课程',
    desc: '课程列表按六大类别组织，可在顶部标签页之间切换。您还可以按授课教师、上课时间或关键词搜索，快速定位目标课程。',
    tips: ['名额实时刷新，已满课程无法再选', '冲突列会提示与已选课程的时间重叠情况']
  },
  {
    title: '选课与冲突检测',
    desc: '在课程详情中点击选课，系统将自动检查时间是否冲突、学分是否超限。检测通过后课程即加入您的选课清单，对应名额同步减少。',
    tips: ['同一时段只能选修一门课程', '本学期学分上限为 32 分', '选课后可随时在选课记录页面退课']
  },
  {
    title: '查看与管理课表',
    desc: '我的课表以周视图展示已选课程安排，有冲突的课程会高亮提示。选课记录页面集中管理已选课程、查看学分统计，并支持退课操作。',
    tips: ['课表按周一至周五自动排列', '退课后名额即刻恢复', '个人中心可查看各类课程学分分布']
  }
]

const faqs = [
  { q: '选课学分上限是多少？', a: '每学期学分上限为 32 分，系统会自动校验，超出后无法继续选课。' },
  { q: '同一时间段能选多门课吗？', a: '不能。系统会检测时间冲突并明确提示冲突课程名称，同一时段只能保留一门。' },
  { q: '选课后可以退课吗？', a: '可以。在选课记录页面找到课程点击退课即可，名额会立即恢复。' },
  { q: '退出登录后记录还在吗？', a: '选课记录保存在浏览器中，退出后重新登录数据仍在。' },
  { q: '怎么看课程的具体内容？', a: '在课程列表点击课程名称，可查看教学框架、授课教师、时间地点和名额情况。' },
  { q: '学分统计在哪看？', a: '个人中心的"学习统计"模块展示已选学分和各类别分布。' }
]
</script>

<style scoped>
.guide-page {
  max-width: 920px;
  margin: 0 auto;
  padding: 0 16px 48px;
}

/* ========== 标题区 ========== */
.guide-hero {
  text-align: center;
  padding: 32px 0 28px;
  margin-bottom: 24px;
}
.hero-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: linear-gradient(135deg, #eef4fb, #dce9f8);
  color: #5182b8;
  box-shadow: 0 4px 14px rgba(81,130,184,0.15);
  margin-bottom: 20px;
}
.guide-hero h1 {
  font-family: 'Noto Serif SC', serif;
  font-size: 32px;
  font-weight: 800;
  color: #1a2a3a;
  margin: 0 0 12px;
  letter-spacing: 3px;
}
.guide-hero p {
  font-size: 15px;
  color: #8e9aab;
  margin: 0;
}
.hero-divider {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 20px;
}
.hero-divider span {
  width: 32px;
  height: 3px;
  border-radius: 2px;
}
.hero-divider span:nth-child(1) { background: #c0d8f0; }
.hero-divider span:nth-child(2) { background: #7aadd9; width: 48px; }
.hero-divider span:nth-child(3) { background: #c0d8f0; }

/* ========== 区块卡片 ========== */
.section-card {
  background: #fff;
  border-radius: 16px;
  padding: 32px 36px 28px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.04);
}
.flow-section {
  background: linear-gradient(180deg, #fafcfe 0%, #fff 40%);
}

.sc-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}
.sc-badge-box {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: linear-gradient(135deg, #5182b8, #7aadd9);
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Inter', sans-serif;
  flex-shrink: 0;
  box-shadow: 0 3px 10px rgba(81,130,184,0.2);
}
.sc-badge-box.blue {
  background: linear-gradient(135deg, #5182b8, #3a7bd5);
}
.sc-badge-box.amber {
  background: linear-gradient(135deg, #e8a25c, #d4915a);
  box-shadow: 0 3px 10px rgba(212,145,90,0.2);
}
.sc-title-group h2 {
  font-size: 18px;
  font-weight: 600;
  color: #1a2a3a;
  margin: 0 0 3px;
}
.sc-sub {
  font-size: 13px;
  color: #95a5a6;
}

/* ========== 流程 ========== */
.flow-track { position: relative; padding: 0 0 8px; }
.flow-row {
  display: flex;
  justify-content: center;
  gap: 56px;
  padding: 18px 0 8px;
  align-items: flex-start;
}
.flow-connector {
  position: absolute;
  top: 40px;
  left: 12%;
  right: 12%;
  height: 3px;
  background: linear-gradient(90deg, #e8eef5, #c0d8f0 20%, #7aadd9 50%, #c0d8f0 80%, #e8eef5);
  border-radius: 2px;
}
.flow-node { display: flex; flex-direction: column; align-items: center; z-index: 1; }
.flow-circle {
  width: 56px; height: 56px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  position: relative;
  box-shadow: 0 4px 14px rgba(0,0,0,0.08);
  overflow: hidden;
}
.flow-circle.c1 { background: #eef4fb; }
.flow-circle.c2 { background: #e8f5e9; }
.flow-circle.c3 { background: #fff3e0; }
.flow-circle.c4 { background: #ede7f6; }
.flow-num {
  font-size: 20px; font-weight: 700;
  font-family: 'Inter', sans-serif;
  z-index: 1;
}
.flow-circle.c1 .flow-num { color: #3a7bd5; }
.flow-circle.c2 .flow-num { color: #43a047; }
.flow-circle.c3 .flow-num { color: #ef6c00; }
.flow-circle.c4 .flow-num { color: #5e35b1; }
.flow-check {
  position: absolute; inset: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 24px; font-weight: 700; color: #fff;
  background: inherit;
  opacity: 0; transition: opacity 0.3s;
}
.flow-circle:hover .flow-check { opacity: 0.6; }
.flow-circle:hover .flow-num { display: none; }
.flow-text {
  font-size: 13px; color: #5a6b7a;
  margin-top: 12px; font-weight: 500;
}

/* ========== 详细步骤 ========== */
.detail-list { display: flex; flex-direction: column; }
.detail-card { display: flex; gap: 0; }
.dt-left {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 4px;
}
.dt-num-ring {
  width: 36px; height: 36px;
  border-radius: 50%;
  border: 2px solid #d0dde8;
  background: #fff;
  display: flex; align-items: center; justify-content: center;
  font-size: 15px; font-weight: 700; color: #5a7a9a;
  font-family: 'Inter', sans-serif;
  flex-shrink: 0;
}
.dt-connector {
  width: 2px; flex: 1;
  background: linear-gradient(180deg, #d0dde8, transparent);
  min-height: 24px;
  margin: 6px 0;
}
.dt-right { flex: 1; padding-bottom: 20px; }
.dt-card {
  background: #fafcfd;
  border: 1px solid #eef3f7;
  border-radius: 12px;
  padding: 18px 22px;
  transition: all 0.25s;
}
.dt-card:hover { background: #f5f9fd; border-color: #d0dde8; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
.dt-card h3 {
  font-size: 16px; font-weight: 600;
  color: #1a2a3a; margin: 0 0 6px;
}
.dt-card p {
  font-size: 14px; color: #5a6b7a;
  line-height: 1.7; margin: 0 0 10px;
}
.dt-tips { display: flex; flex-direction: column; gap: 6px; }
.dt-tip {
  display: flex; align-items: center; gap: 8px;
  font-size: 13px; color: #8593a3;
}
.tip-marker {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: #c0d8f0;
  flex-shrink: 0;
}

/* ========== FAQ ========== */
.faq-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.faq-card {
  background: #fafcfd;
  border: 1px solid #eef3f7;
  border-radius: 14px;
  padding: 20px 22px;
  transition: all 0.25s;
}
.faq-card:hover { border-color: #dbe3ec; box-shadow: 0 4px 16px rgba(0,0,0,0.05); }
.faq-card-head { margin-bottom: 8px; }
.faq-q-badge {
  display: inline-block;
  font-size: 11px; font-weight: 700;
  color: #d4915a;
  background: #fdf3ea;
  padding: 2px 10px; border-radius: 10px;
  font-family: 'Inter', sans-serif;
  letter-spacing: 0.5px;
}
.faq-card-q {
  font-size: 14px; font-weight: 600; color: #1a2a3a;
  margin: 0 0 8px; line-height: 1.5;
}
.faq-card-divider {
  width: 28px; height: 2px;
  background: #eef3f7; border-radius: 1px;
  margin-bottom: 8px;
}
.faq-card-a {
  font-size: 13px; color: #7a8a9a;
  line-height: 1.65; margin: 0;
}

/* ========== 联系方式 ========== */
.contact-section { padding: 8px 0 0; }
.contact-card {
  display: flex; align-items: center;
  padding: 20px 28px;
  background: linear-gradient(135deg, #f5f8fc, #eef4fb);
  border-radius: 14px;
  border: 1px solid #e0eaf5;
  gap: 18px;
}
.contact-icon-wrap {
  width: 44px; height: 44px;
  border-radius: 12px;
  background: #fff;
  display: flex; align-items: center; justify-content: center;
  color: #5182b8;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}
.contact-text { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.contact-label { font-size: 12px; color: #95a5a6; }
.contact-phone { font-size: 18px; font-weight: 700; color: #3a6da5; font-family: 'Inter', sans-serif; letter-spacing: 1px; }
.contact-note { font-size: 12px; color: #b0bcc8; white-space: nowrap; }

@media screen and (max-width: 640px) {
  .section-card { padding: 22px 18px; }
  .flow-row { gap: 24px; }
  .flow-circle { width: 46px; height: 46px; }
  .flow-connector { left: 5%; right: 5%; }
  .faq-grid { grid-template-columns: 1fr; }
  .contact-card { flex-wrap: wrap; }
}
</style>
