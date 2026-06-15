<template>
  <div class="course-detail-page">
    <h2 style="margin-bottom: 20px;">课程详情</h2>

    <div v-if="loading" v-loading="loading" element-loading-text="正在加载课程信息..." style="min-height: 300px;"></div>

    <template v-else-if="course">
      <!-- 课程信息卡片 - 展示课程全部8个字段信息 -->
      <el-card class="page-card">
        <template #header>
          <div class="card-header">
            <span class="card-header-title">{{ course.courseName }}</span>
            <el-tag
              :type="getTypeTag(course.type)"
              size="large"
              effect="dark"
            >
              {{ course.type }}
            </el-tag>
          </div>
        </template>

        <el-descriptions :column="2" border size="large">
          <el-descriptions-item label="课程名称" :span="2">
            <span class="course-name-highlight">{{ course.courseName }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="课程类型">
            <el-tag :type="getTypeTag(course.type)" size="small" effect="light" :class="getTagClass(course.type)">
              {{ course.type }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="授课教师">
            {{ course.teacher }}
          </el-descriptions-item>
          <el-descriptions-item label="学分数">
            <el-tag type="warning" size="small">{{ course.credits }} 学分</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="上课时间">
            {{ course.time }}
          </el-descriptions-item>
          <el-descriptions-item label="上课地点">
            {{ course.location }}
          </el-descriptions-item>
          <el-descriptions-item label="剩余名额">
            <el-tag :type="course.quota > 0 ? 'success' : 'danger'" size="small">
              {{ course.quota > 0 ? `${course.quota} 个名额` : '已满' }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <!-- 课程简介卡片 -->
      <el-card class="page-card">
        <template #header>
          <span class="card-header-title">课程简介</span>
        </template>
        <p class="course-description">{{ course.description }}</p>
      </el-card>

      <!-- 操作按钮区域 -->
      <el-card class="page-card">
        <div class="action-area">
          <el-button :icon="ArrowLeft" @click="goBack">返回列表</el-button>

          <template v-if="currentUser">
            <!-- 冲突提示 -->
            <el-alert
              v-if="conflictInfo.hasConflict && !isSelected"
              :title="conflictInfo.message"
              :type="conflictInfo.type === 'credit' ? 'warning' : 'warning'"
              :closable="false"
              show-icon
              style="margin-bottom: 12px;"
            />
            <el-button
              v-if="!isSelected"
              type="primary"
              :icon="Check"
              :loading="selectLoading"
              :disabled="isSelectDisabled"
              @click="handleSelectCourse"
            >
              <template v-if="course.quota <= 0">名额已满</template>
              <template v-else-if="conflictInfo.type === 'credit'">不能选课</template>
              <template v-else-if="conflictInfo.type === 'time'">与已选课程冲突</template>
              <template v-else>立即选课</template>
            </el-button>
            <el-tag v-else type="success" size="large">
              <el-icon><CircleCheckFilled /></el-icon> 已选该课程
            </el-tag>
          </template>
          <template v-else>
            <el-button type="warning" @click="goToLogin">请先登录后再选课</el-button>
          </template>
        </div>
      </el-card>

      <!-- 课程冲突检测信息 -->
      <el-card class="page-card" v-if="currentUser && selectedCourses.length > 0">
        <template #header>
          <span class="card-header-title">已选课程列表（共 {{ selectedCourses.length }} 门，{{ totalCredits }} 学分）</span>
        </template>
        <el-table :data="selectedCourses" stripe size="small">
          <el-table-column prop="courseName" label="课程名称" />
          <el-table-column prop="teacher" label="教师" width="100" />
          <el-table-column prop="credits" label="学分" width="80" align="center" />
          <el-table-column prop="time" label="上课时间" min-width="160" />
          <el-table-column prop="location" label="地点" width="120" />
        </el-table>
      </el-card>
    </template>

    <!-- 课程不存在 -->
    <el-card class="page-card" v-else>
      <el-empty description="课程不存在或已被移除">
        <el-button type="primary" @click="goBack">返回课程列表</el-button>
      </el-empty>
    </el-card>
  </div>
</template>

<script setup>
/**
 * 课程详情页 CourseDetail.vue
 * 功能：课程信息展示 + 选课操作
 * 从路由参数获取courseId，查找对应课程
 * 选课操作：点击选课 → 冲突检测 → 结果提示 → 更新课表
 *
 * 页面跳转逻辑：课程详情页 → 选课成功后自动跳转到个人课表页
 */
import { ref, computed, inject, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Check, CircleCheckFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { useCourseStore } from '@/utils/courseStore'
import { checkCourseConflict } from '@/utils/conflictCheck'
import { selectCourse as apiSelectCourse } from '@/api/courseApi'

const route = useRoute()
const router = useRouter()
const currentUser = inject('currentUser')
const selectedCourses = inject('selectedCourses')
const selectedCourseIds = inject('selectedCourseIds')
const addCourse = inject('addCourse')

const { findById } = useCourseStore()

const course = ref(null)
const loading = ref(true)
const selectLoading = ref(false)

// 是否已选该课程
const isSelected = computed(() => {
  if (!course.value) return false
  return selectedCourseIds.value.includes(course.value.id)
})

// 已选课程总学分
const totalCredits = computed(() => {
  return selectedCourses.value.reduce((sum, c) => sum + c.credits, 0)
})

// 检测当前课程与已选课程的冲突
const conflictInfo = computed(() => {
  if (!course.value) return { hasConflict: false, conflictCourse: '', message: '', type: '' }
  // 名额已满单独处理
  if (course.value.quota <= 0) {
    return { hasConflict: false, conflictCourse: '', message: '', type: '' }
  }
  if (!selectedCourses.value?.length) return { hasConflict: false, conflictCourse: '', message: '', type: '' }
  const result = checkCourseConflict(course.value, selectedCourses.value)
  if (result.conflict) {
    // 学分上限
    if (result.message === '已到达选课学分上限') {
      return { hasConflict: true, conflictCourse: '', message: '已到达选课学分上限', type: 'credit' }
    }
    // 时间冲突：从消息中提取冲突课程名
    const match = result.message.match(/《(.+?)》/)
    return { hasConflict: true, conflictCourse: match ? match[1] : '', message: `与已选课程《${match ? match[1] : ''}》时间冲突`, type: 'time' }
  }
  return { hasConflict: false, conflictCourse: '', message: '', type: '' }
})

// 选课按钮是否禁用
const isSelectDisabled = computed(() => {
  if (!course.value) return true
  if (course.value.quota <= 0) return true
  if (conflictInfo.value.hasConflict) return true
  return false
})

// 获取课程类型Tag样式
function getTypeTag(type) {
  const map = {
    '专业必修课': '',
    '专业选修课': 'success',
    '通识课': 'warning',
    '思政课': 'danger',
    '体育课': '',
    '实践课': '',
  }
  return map[type] || ''
}

function getTagClass(type) {
  return type === '体育课' ? 'tag-sports' : type === '实践课' ? 'tag-practice' : ''
}

// 加载课程信息
function loadCourse() {
  const courseId = route.params.courseId
  const found = findById(courseId)
  if (found) {
    course.value = { ...found }
  } else {
    course.value = null
  }
  loading.value = false
}

/**
 * 选课操作完整流程（对应论文要求3的三层校验和论文要求6的7步时序）：
 * 步骤1：用户点击"选课"按钮
 * 步骤2：前端获取当前用户ID和课程ID
 * 步骤3：调用冲突检测函数checkCourseConflict进行三层校验
 * 步骤4：冲突 → 弹出错误提示，终止流程
 * 步骤5：无冲突 → 调用选课提交接口selectCourse(userId, courseId)
 * 步骤6：更新localStorage中的selectedCourseIds数组
 * 步骤7：提示选课成功，自动跳转到个人课表页
 */
async function handleSelectCourse() {
  if (!currentUser.value) {
    ElMessage.warning('请先登录后再选课')
    return
  }

  if (!course.value) return

  selectLoading.value = true

  try {
    // 步骤3：调用冲突检测函数进行三层校验
    const conflictResult = checkCourseConflict(course.value, selectedCourses.value)

    // 步骤4：冲突 → 弹出错误提示，终止流程
    if (conflictResult.conflict) {
      ElMessage.error(conflictResult.message)
      selectLoading.value = false
      return
    }

    // 步骤5：无冲突 → 调用选课提交接口
    const result = await apiSelectCourse(currentUser.value.userId, course.value.id)

    if (result.code === 200) {
      // 步骤6：更新localStorage中的selectedCourseIds数组
      addCourse(course.value.id)

      // 步骤7：提示选课成功，自动跳转到个人课表页
      ElMessage.success(`选课成功！《${course.value.courseName}》已添加到您的课表中`)
      setTimeout(() => {
        router.push('/timetable')
      }, 1000)
    } else {
      ElMessage.error(result.message || '选课失败，请重试')
    }
  } catch (error) {
    ElMessage.error('选课请求异常，请检查网络后重试')
  } finally {
    selectLoading.value = false
  }
}

function goBack() {
  router.push('/courses')
}

function goToLogin() {
  router.push('/profile')
}

onMounted(() => {
  loadCourse()
})
</script>

<style scoped>
.course-detail-page {
  max-width: 1000px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-header-title {
  font-size: 17px;
  font-weight: 500;
}

.course-name-highlight {
  font-size: 16px;
  font-weight: 500;
  color: #2D8CF0;
}

.action-area {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 10px 0;
}

.course-description {
  font-size: 14px;
  line-height: 1.8;
  color: #606266;
  margin: 0;
  padding: 4px 0;
  text-indent: 2em;
}

/* 体育课湖蓝标签 */
.tag-sports {
  background-color: #e0f7fa !important;
  border-color: #b2ebf2 !important;
  color: #4dd0e1 !important;
  font-weight: 500;
  font-size: 12px;
}
/* 实践课紫色标签 */
.tag-practice {
  background-color: #f3e5f5 !important;
  border-color: #e1bee7 !important;
  color: #ba68c8 !important;
  font-weight: 500;
  font-size: 12px;
}
</style>
