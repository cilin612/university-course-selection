<template>
  <div class="profile-page">
    <h2 class="page-title">个人中心</h2>

    <!-- 未登录状态 -->
    <template v-if="!currentUser">
      <!-- 登录/注册切换选项卡 -->
      <el-card class="page-card login-card">
        <template #header>
          <div class="login-header">
            <el-icon :size="28" color="#2D8CF0"><UserFilled /></el-icon>
            <span class="login-title">{{ isLoginMode ? '用户登录' : '用户注册' }}</span>
          </div>
        </template>

        <!-- 登录模式 -->
        <template v-if="isLoginMode">
          <el-form
            ref="loginFormRef"
            :model="loginForm"
            :rules="loginRules"
            label-position="top"
            size="large"
            @submit.prevent="handleLogin"
          >
            <el-form-item label="学号" prop="studentId">
              <el-input
                v-model="loginForm.studentId"
                placeholder="请输入学号"
                :prefix-icon="User"
                clearable
              />
            </el-form-item>
            <el-form-item label="密码" prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                :prefix-icon="Lock"
                show-password
                clearable
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                :loading="loginLoading"
                style="width: 100%;"
                @click="handleLogin"
              >
                登 录
              </el-button>
            </el-form-item>
          </el-form>
        </template>

        <!-- 注册模式 -->
        <template v-else>
          <el-form
            ref="registerFormRef"
            :model="registerForm"
            :rules="registerRules"
            label-position="top"
            size="large"
            @submit.prevent="handleRegister"
          >
            <el-form-item label="姓名" prop="name">
              <el-input
                v-model="registerForm.name"
                placeholder="请输入真实姓名"
                :prefix-icon="User"
                clearable
              />
            </el-form-item>
            <el-form-item label="学号" prop="studentId">
              <el-input
                v-model="registerForm.studentId"
                placeholder="请输入学号（6-20位）"
                :prefix-icon="Postcard"
                clearable
              />
            </el-form-item>
            <el-form-item label="密码" prop="password">
              <el-input
                v-model="registerForm.password"
                type="password"
                placeholder="8-20位，须包含字母和数字"
                :prefix-icon="Lock"
                show-password
                clearable
                @input="checkPasswordStrength"
              />
              <div class="pwd-strength" v-if="registerForm.password">
                <span class="strength-bar">
                  <span class="strength-fill" :class="pwdStrengthClass" :style="{ width: pwdStrengthPercent + '%' }"></span>
                </span>
                <span class="strength-text" :class="pwdStrengthClass">{{ pwdStrengthLabel }}</span>
              </div>
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input
                v-model="registerForm.confirmPassword"
                type="password"
                placeholder="请再次输入密码"
                :prefix-icon="Lock"
                show-password
                clearable
              />
            </el-form-item>
            <el-form-item label="头像">
              <el-upload
                class="avatar-uploader"
                :show-file-list="false"
                :before-upload="beforeAvatarUpload"
                :auto-upload="false"
                :on-change="handleAvatarChange"
                accept="image/*"
              >
                <el-avatar v-if="registerForm.avatar" :size="64" :src="registerForm.avatar" />
                <el-icon v-else :size="32" class="avatar-upload-icon"><Plus /></el-icon>
                <span v-if="!registerForm.avatar" class="upload-tip">点击上传</span>
              </el-upload>
            </el-form-item>
            <el-form-item>
              <el-button
                type="success"
                :loading="registerLoading"
                style="width: 100%;"
                @click="handleRegister"
              >
                注 册
              </el-button>
            </el-form-item>
          </el-form>
        </template>

        <el-divider />
        <div class="mode-switch">
          <span v-if="isLoginMode">
            还没有账号？
            <el-button type="primary" link @click="switchToRegister">立即注册</el-button>
          </span>
          <span v-else>
            已有账号？
            <el-button type="primary" link @click="switchToLogin">立即登录</el-button>
          </span>
        </div>
      </el-card>
    </template>

    <!-- 已登录状态：显示用户信息 -->
    <template v-else>
      <!-- 用户基本信息卡片 -->
      <el-card class="page-card">
        <template #header>
          <div class="profile-header">
            <el-avatar :size="56" :src="currentUser.avatar" icon="UserFilled" />
            <div class="profile-header-info">
              <h3 class="user-name">{{ currentUser.name }}</h3>
              <p class="user-id">学号：{{ currentUser.studentId }}</p>
            </div>
            <el-tag type="success" size="large" effect="dark">已登录</el-tag>
          </div>
        </template>

        <el-descriptions :column="2" border>
          <el-descriptions-item label="用户ID">{{ currentUser.userId }}</el-descriptions-item>
          <el-descriptions-item label="姓名">{{ currentUser.name }}</el-descriptions-item>
          <el-descriptions-item label="学号">{{ currentUser.studentId }}</el-descriptions-item>
          <el-descriptions-item label="角色">学生</el-descriptions-item>
          <el-descriptions-item label="已选课程">{{ selectedCourses.length }} 门</el-descriptions-item>
          <el-descriptions-item label="总学分">{{ totalCredits }} / 32</el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 统计数据卡片 -->
      <el-card class="page-card">
        <template #header>
          <span class="card-header-title">学习统计</span>
        </template>
        <el-row :gutter="16">
          <el-col :span="8">
            <el-statistic title="专业必修课" :value="typeCounts['专业必修课']" suffix="门">
              <template #prefix>
                <el-icon :size="20" color="#2D8CF0"><Reading /></el-icon>
              </template>
            </el-statistic>
          </el-col>
          <el-col :span="8">
            <el-statistic title="专业选修课" :value="typeCounts['专业选修课']" suffix="门">
              <template #prefix>
                <el-icon :size="20" color="#67C23A"><Collection /></el-icon>
              </template>
            </el-statistic>
          </el-col>
          <el-col :span="8">
            <el-statistic title="通识课" :value="typeCounts['通识课']" suffix="门">
              <template #prefix>
                <el-icon :size="20" color="#E6A23C"><Notebook /></el-icon>
              </template>
            </el-statistic>
          </el-col>
        </el-row>
        <el-row :gutter="16" style="margin-top: 20px;">
          <el-col :span="8">
            <el-statistic title="思政课" :value="typeCounts['思政课']" suffix="门">
              <template #prefix>
                <el-icon :size="20" color="#E53E3E"><Flag /></el-icon>
              </template>
            </el-statistic>
          </el-col>
          <el-col :span="8">
            <el-statistic title="体育课" :value="typeCounts['体育课']" suffix="门">
              <template #prefix>
                <el-icon :size="20" color="#00BCD4"><Basketball /></el-icon>
              </template>
            </el-statistic>
          </el-col>
          <el-col :span="8">
            <el-statistic title="实践课" :value="typeCounts['实践课']" suffix="门">
              <template #prefix>
                <el-icon :size="20" color="#7C4DFF"><Suitcase /></el-icon>
              </template>
            </el-statistic>
          </el-col>
        </el-row>
      </el-card>

      <!-- 快捷操作卡片 -->
      <el-card class="page-card">
        <div class="quick-actions">
          <el-button type="primary" :icon="Reading" @click="goToCourseList">浏览课程</el-button>
          <el-button type="success" :icon="Calendar" @click="goToTimetable">查看课表</el-button>
          <el-button type="warning" :icon="Collection" @click="goToRecords">选课记录</el-button>
          <el-button
            type="danger"
            :icon="SwitchButton"
            :loading="logoutLoading"
            @click="handleLogout"
          >
            退出登录
          </el-button>
        </div>
      </el-card>
    </template>
  </div>
</template>

<script setup>
/**
 * 个人中心页 Profile.vue
 * 功能：用户注册 + 登录 + 退出 + 用户信息展示
 *
 * 数据流向：用户注册 → localStorage存储users → 用户登录 → localStorage存储currentUser → 全局状态共享
 * 对应论文要求5：localStorage模拟登录与数据持久化
 */
import { ref, reactive, computed, inject } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { User, Lock, SwitchButton, Reading, Collection, Notebook, Flag, Basketball, Suitcase, Calendar, UserFilled, Postcard, Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()
const currentUser = inject('currentUser')
const selectedCourses = inject('selectedCourses')
const loginFn = inject('login')
const logoutFn = inject('logout')

// 登录/注册模式切换
const isLoginMode = ref(true)

const loginFormRef = ref(null)
const registerFormRef = ref(null)
const loginLoading = ref(false)
const registerLoading = ref(false)
const logoutLoading = ref(false)

// 登录表单
const loginForm = reactive({
  studentId: '',
  password: ''
})

// 注册表单
const registerForm = reactive({
  name: '',
  studentId: '',
  password: '',
  confirmPassword: '',
  avatar: ''
})

// 登录表单验证规则
const loginRules = {
  studentId: [
    { required: true, message: '请输入学号', trigger: 'blur' },
    { min: 6, max: 20, message: '学号长度在6-20位之间', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6-20位之间', trigger: 'blur' }
  ]
}

// 头像上传相关
function handleAvatarChange(file) {
  const reader = new FileReader()
  reader.onload = (e) => {
    registerForm.avatar = e.target.result
  }
  reader.readAsDataURL(file.raw)
}

function beforeAvatarUpload(file) {
  const isValid = file.type.startsWith('image/')
  if (!isValid) ElMessage.error('请上传图片格式文件')
  return false // 阻止自动上传，手动处理
}

// 注册表单验证规则
const validateConfirmPassword = (rule, value, callback) => {
  if (value !== registerForm.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

// 密码复杂度校验：必须包含字母和数字
function validatePasswordComplexity(rule, value, callback) {
  if (!value) {
    callback(new Error('请设置密码'))
    return
  }
  if (value.length < 8) {
    callback(new Error('密码至少8位'))
    return
  }
  const hasLetter = /[a-zA-Z]/.test(value)
  const hasDigit = /[0-9]/.test(value)
  if (!hasLetter) {
    callback(new Error('密码必须包含字母'))
    return
  }
  if (!hasDigit) {
    callback(new Error('密码必须包含数字'))
    return
  }
  callback()
}

// 密码强度检测
const pwdStrengthPercent = ref(0)
const pwdStrengthClass = ref('')
const pwdStrengthLabel = ref('')

function checkPasswordStrength() {
  const pwd = registerForm.password
  if (!pwd) {
    pwdStrengthPercent.value = 0
    pwdStrengthClass.value = ''
    pwdStrengthLabel.value = ''
    return
  }
  let score = 0
  if (pwd.length >= 8) score += 25
  if (pwd.length >= 10) score += 10
  if (/[a-z]/.test(pwd)) score += 10
  if (/[A-Z]/.test(pwd)) score += 15
  if (/[0-9]/.test(pwd)) score += 15
  if (/[^a-zA-Z0-9]/.test(pwd)) score += 25

  pwdStrengthPercent.value = Math.min(score, 100)
  if (score < 40) {
    pwdStrengthClass.value = 'weak'
    pwdStrengthLabel.value = '弱'
  } else if (score < 70) {
    pwdStrengthClass.value = 'medium'
    pwdStrengthLabel.value = '中'
  } else {
    pwdStrengthClass.value = 'strong'
    pwdStrengthLabel.value = '强'
  }
}

const registerRules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' },
    { min: 2, max: 10, message: '姓名长度在2-10个字符之间', trigger: 'blur' }
  ],
  studentId: [
    { required: true, message: '请输入学号', trigger: 'blur' },
    { min: 6, max: 20, message: '学号长度在6-20位之间', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请设置密码', trigger: 'blur' },
    { min: 8, max: 20, message: '密码长度在8-20位之间', trigger: 'blur' },
    { validator: validatePasswordComplexity, trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

// 课程类型统计（与课程列表6种类型保持一致，响应式实时更新）
const courseTypes = ['专业必修课', '专业选修课', '通识课', '思政课', '体育课', '实践课']
const typeCounts = computed(() => {
  const counts = {}
  courseTypes.forEach(t => { counts[t] = 0 })
  selectedCourses.value.forEach(c => {
    if (counts[c.type] !== undefined) counts[c.type]++
  })
  return counts
})

// 总学分
const totalCredits = computed(() => selectedCourses.value.reduce((sum, c) => sum + c.credits, 0))

/**
 * localStorage存储所有注册用户的工具函数
 * users存储结构：[{ userId, name, studentId, password }, ...]
 */
function getUsers() {
  try {
    const raw = localStorage.getItem('registeredUsers')
    return raw ? JSON.parse(raw) : []
  } catch (e) {
    return []
  }
}

function saveUsers(users) {
  try {
    localStorage.setItem('registeredUsers', JSON.stringify(users))
  } catch (e) {
    console.error('保存用户数据失败', e)
  }
}

/**
 * 注册处理
 * 1. 表单验证
 * 2. 检查学号是否已注册
 * 3. 存储到localStorage的registeredUsers数组
 * 4. 自动登录并跳转
 */
async function handleRegister() {
  if (!registerFormRef.value) return

  try {
    await registerFormRef.value.validate()
    registerLoading.value = true

    // 模拟延迟
    await new Promise(resolve => setTimeout(resolve, 300))

    const users = getUsers()

    // 检查学号是否已注册
    if (users.find(u => u.studentId === registerForm.studentId)) {
      ElMessage.error('该学号已被注册，请直接登录')
      registerLoading.value = false
      return
    }

    // 生成用户ID（自增）
    const maxId = users.length > 0 ? Math.max(...users.map(u => u.userId)) : 1000
    const newUser = {
      userId: maxId + 1,
      name: registerForm.name,
      studentId: registerForm.studentId,
      password: registerForm.password,
      avatar: registerForm.avatar || ''
    }

    // 保存到localStorage
    users.push(newUser)
    saveUsers(users)

    ElMessage.success('注册成功！正在自动登录...')

    // 自动登录
    loginFn({
      userId: newUser.userId,
      name: newUser.name,
      studentId: newUser.studentId,
      avatar: newUser.avatar || ''
    })

    // 清空注册表单
    registerForm.name = ''
    registerForm.studentId = ''
    registerForm.password = ''
    registerForm.confirmPassword = ''

    // 跳转首页
    const redirect = route.query.redirect || '/'
    setTimeout(() => {
      router.push(redirect)
    }, 500)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.warning('请完整填写注册信息')
    }
  } finally {
    registerLoading.value = false
  }
}

/**
 * 登录处理
 * 从localStorage的registeredUsers中验证账号密码
 */
async function handleLogin() {
  if (!loginFormRef.value) return

  try {
    await loginFormRef.value.validate()
    loginLoading.value = true

    // 模拟延迟
    await new Promise(resolve => setTimeout(resolve, 300))

    const users = getUsers()

    // 在已注册用户中查找匹配的学号和密码
    const matchedUser = users.find(
      u => u.studentId === loginForm.studentId && u.password === loginForm.password
    )

    if (!matchedUser) {
      // 检查学号是否存在
      const userExists = users.find(u => u.studentId === loginForm.studentId)
      if (userExists) {
        ElMessage.error('密码错误，请重试')
      } else {
        ElMessage.error('该学号尚未注册，请先注册')
      }
      loginLoading.value = false
      return
    }

    // 登录成功
    loginFn({
      userId: matchedUser.userId,
      name: matchedUser.name,
      studentId: matchedUser.studentId
    })

    ElMessage.success(`登录成功！欢迎您，${matchedUser.name}`)

    // 清空登录表单
    loginForm.studentId = ''
    loginForm.password = ''

    // 跳转
    const redirect = route.query.redirect || '/'
    setTimeout(() => {
      router.push(redirect)
    }, 500)
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.warning('请填写完整的登录信息')
    }
  } finally {
    loginLoading.value = false
  }
}

/**
 * 退出登录处理
 */
async function handleLogout() {
  logoutLoading.value = true
  await new Promise(resolve => setTimeout(resolve, 300))
  logoutFn()
  ElMessage.success('已成功退出登录')
  logoutLoading.value = false
}

// 切换登录/注册模式
function switchToRegister() {
  isLoginMode.value = false
  loginForm.studentId = ''
  loginForm.password = ''
}

function switchToLogin() {
  isLoginMode.value = true
  registerForm.name = ''
  registerForm.studentId = ''
  registerForm.password = ''
  registerForm.confirmPassword = ''
}

function goToCourseList() {
  router.push('/courses')
}

function goToTimetable() {
  router.push('/timetable')
}

function goToRecords() {
  router.push('/records')
}
</script>

<style scoped>
.profile-page {
  max-width: 900px;
  margin: 0 auto;
  font-family: 'Noto Sans SC', sans-serif;
}

.page-title {
  font-size: 22px;
  font-weight: 600;
  color: #1a2a3a;
  margin: 0 0 22px;
  letter-spacing: 0.5px;
}

.login-card {
  max-width: 460px;
  margin: 30px auto 0;
  border-radius: 14px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.06);
}

.login-header {
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: center;
}

.login-title {
  font-size: 21px;
  font-weight: 600;
  color: #1a2a3a;
}

.mode-switch {
  text-align: center;
  font-size: 14px;
  color: #909399;
}

.card-header-title {
  font-size: 17px;
  font-weight: 500;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 4px 0;
}
.profile-header :deep(.el-avatar) {
  box-shadow: 0 3px 12px rgba(45,140,240,0.15);
}
.profile-header-info {
  flex: 1;
}

.user-name {
  font-size: 22px;
  font-weight: 600;
  margin: 0 0 3px;
  color: #1a2a3a;
}

.user-id {
  font-size: 13px;
  color: #95a5a6;
  margin: 0;
}
.profile-header :deep(.el-tag) {
  font-weight: 500;
  border-radius: 8px;
}

/* 描述信息 */
:deep(.el-descriptions) {
  border-radius: 10px;
  overflow: hidden;
}
:deep(.el-descriptions__label) {
  font-weight: 500;
  color: #7a8a9a;
}
:deep(.el-descriptions__content) {
  font-weight: 500;
  color: #2c3e50;
}

/* 学习统计卡片 */
:deep(.el-statistic) {
  background: #fafcfd;
  border-radius: 12px;
  padding: 16px 14px;
  border: 1px solid #eef3f7;
  transition: box-shadow 0.2s;
}
:deep(.el-statistic:hover) {
  box-shadow: 0 2px 10px rgba(0,0,0,0.04);
}
:deep(.el-statistic__head) {
  font-size: 13px;
  font-weight: 500;
  color: #7a8a9a;
}
:deep(.el-statistic__number) {
  font-size: 24px;
  font-weight: 700;
}

.quick-actions {
  display: flex;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
  padding: 8px 0;
}
.quick-actions :deep(.el-button) {
  border-radius: 10px;
  font-weight: 500;
  padding: 10px 22px;
  font-size: 14px;
}

/* 表单 */
:deep(.el-form-item__label) {
  font-weight: 500;
  color: #5a6b7a;
}
:deep(.el-input__wrapper) {
  border-radius: 10px;
}
:deep(.el-button--primary) {
  border-radius: 10px;
  font-weight: 500;
}
:deep(.el-button--success) {
  border-radius: 10px;
  font-weight: 500;
}
:deep(.el-divider__text) {
  font-size: 12px;
  color: #c0c4cc;
}

/* 头像上传 */
.avatar-uploader {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.avatar-uploader :deep(.el-upload) {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  border: 2px dashed #d0dde8;
  border-radius: 12px;
  padding: 16px 24px;
  cursor: pointer;
  transition: border-color 0.2s;
}
.avatar-uploader :deep(.el-upload:hover) {
  border-color: #409EFF;
}
.avatar-upload-icon {
  color: #c0d8f0;
}
.upload-tip {
  font-size: 12px;
  color: #b0bcc8;
}

/* 密码强度指示 */
.pwd-strength {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
}
.strength-bar {
  width: 80px;
  height: 4px;
  background: #e8ecf1;
  border-radius: 2px;
  overflow: hidden;
}
.strength-fill {
  display: block;
  height: 100%;
  border-radius: 2px;
  transition: width 0.3s, background 0.3s;
}
.strength-fill.weak { background: #F56C6C; }
.strength-fill.medium { background: #E6A23C; }
.strength-fill.strong { background: #67C23A; }
.strength-text {
  font-size: 12px;
  font-weight: 500;
}
.strength-text.weak { color: #F56C6C; }
.strength-text.medium { color: #E6A23C; }
.strength-text.strong { color: #67C23A; }
</style>
