<template>
  <div class="selection-record-page">
    <h2 class="page-title">选课记录</h2>

    <!-- 未登录状态 -->
    <el-card class="page-card" v-if="!currentUser">
      <el-empty description="请先登录后查看选课记录">
        <el-button type="primary" @click="goToLogin">前往登录</el-button>
      </el-empty>
    </el-card>

    <!-- 已登录状态 -->
    <template v-else>
      <!-- 已选课程统计 -->
      <el-card class="page-card stats-card">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-statistic title="已选课程数" :value="selectedCourses.length" suffix="门" />
          </el-col>
          <el-col :span="8">
            <el-statistic title="总学分" :value="totalCredits" suffix="分" />
          </el-col>
          <el-col :span="8">
            <el-statistic title="学分上限" :value="32" suffix="分" />
          </el-col>
        </el-row>
      </el-card>

      <!-- 已选课程列表 -->
      <el-card class="page-card">
        <template v-if="selectedCourses.length > 0">
          <div class="table-wrapper">
          <el-table
            :data="selectedCourses"
            stripe
            style="width: auto;"
            row-class-name="table-row-hover"
            :header-cell-style="{ background: '#f5f7fa', color: '#303133', fontWeight: 'bold' }"
          >
            <el-table-column type="index" label="序号" width="50" align="center" />
            <el-table-column prop="courseCode" label="课程号" width="90" align="center" />
            <el-table-column prop="courseName" label="课程名称" width="175" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="course-name-link" @click="goToDetail(row.id)">
                  {{ row.courseName }}
                </span>
              </template>
            </el-table-column>
            <el-table-column prop="type" label="课程类型" width="110" align="center">
              <template #default="{ row }">
                <el-tag
                  :type="getTypeTag(row.type)"
                  size="small"
                  effect="light"
                  :class="getTagClass(row.type)"
                >
                  {{ row.type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="teacher" label="授课教师" width="90" align="center" />
            <el-table-column prop="credits" label="学分" width="70" align="center">
              <template #default="{ row }">
                <span class="credits-num">{{ row.credits }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="time" label="上课时间" width="145" />
            <el-table-column prop="location" label="上课地点" width="125" align="center" />
            <el-table-column label="选课时间" width="150" align="center">
              <template #default="{ row }">
                <span class="enroll-time">{{ getEnrollTime(row.id) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="125" align="center" fixed="right">
              <template #default="{ row }">
                <el-button
                  type="danger"
                  size="small"
                  :icon="Delete"
                  :loading="dropLoadingMap[row.id]"
                  @click="handleDropCourse(row)"
                >
                  退课
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          </div>

          <!-- 底部统计 -->
          <div class="table-footer">
            <span class="footer-info">
              已选 <strong>{{ selectedCourses.length }}</strong> 门课程，
              共 <strong style="color: #E6A23C;">{{ totalCredits }}</strong> 学分，
              剩余可选 <strong style="color: #67C23A;">{{ 32 - totalCredits }}</strong> 学分
            </span>
          </div>
        </template>
        <el-empty v-else description="暂无选课记录，快去选课吧！">
          <el-button type="primary" @click="goToCourseList">去选课</el-button>
        </el-empty>
      </el-card>
    </template>
  </div>
</template>

<script setup>
/**
 * 选课记录页 SelectionRecord.vue
 * 功能：已选课程列表 + 退课操作
 *
 * 退课操作：点击退课 → 二次确认 → 结果提示 → 更新课表
 * 页面跳转逻辑：点击课程名称跳转到课程详情页
 */
import { ref, reactive, computed, inject } from 'vue'
import { useRouter } from 'vue-router'
import { Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { dropCourse } from '@/api/courseApi'
import { getSelectedCourseTimestamps } from '@/utils/storage'

const router = useRouter()
const currentUser = inject('currentUser')
const selectedCourses = inject('selectedCourses')
const removeCourse = inject('removeCourse')

// 每行独立的loading状态
const dropLoadingMap = reactive({})

// 选课时间格式化
function getEnrollTime(courseId) {
  if (!currentUser.value) return '-'
  const timestamps = getSelectedCourseTimestamps(currentUser.value.userId)
  const ts = timestamps[courseId]
  if (!ts) return '-'
  const d = new Date(ts)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// 总学分
const totalCredits = computed(() => {
  return selectedCourses.value.reduce((sum, c) => sum + c.credits, 0)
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

// 跳转到课程详情页
function goToDetail(courseId) {
  router.push(`/course/${courseId}`)
}

/**
 * 退课操作完整流程：
 * 1. 弹出二次确认弹窗
 * 2. 用户确认后，调用退课提交接口
 * 3. 更新localStorage中的selectedCourseIds
 * 4. 提示退课成功
 */
async function handleDropCourse(course) {
  try {
    // 二次确认弹窗
    await ElMessageBox.confirm(
      `确定要退选课程《${course.courseName}》吗？退课后将无法恢复。`,
      '退课确认',
      {
        confirmButtonText: '确认退课',
        cancelButtonText: '取消',
        type: 'warning',
        confirmButtonClass: 'el-button--danger',
        cancelButtonClass: 'el-button--default'
      }
    )

    // 设置该行的loading状态
    dropLoadingMap[course.id] = true

    // 调用退课提交接口
    const result = await dropCourse(currentUser.value.userId, course.id)

    if (result.code === 200) {
      // 更新localStorage和全局状态
      removeCourse(course.id)
      ElMessage.success(`退课成功！《${course.courseName}》已从课表中移除`)
    } else {
      ElMessage.error(result.message || '退课失败，请重试')
    }
  } catch (error) {
    // 用户取消或接口异常
    if (error !== 'cancel') {
      ElMessage.error('退课请求异常，请检查网络后重试')
    }
  } finally {
    dropLoadingMap[course.id] = false
  }
}

function goToLogin() {
  router.push('/profile')
}

function goToCourseList() {
  router.push('/courses')
}
</script>

<style scoped>
.selection-record-page {
  max-width: 1200px;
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

/* 统计卡片 */
.stats-card {
  margin-bottom: 18px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f8fafd 0%, #eef4fb 100%);
  border: 1px solid #e0eaf5;
}
.stats-card :deep(.el-statistic__head) {
  font-size: 13px;
  font-weight: 500;
  color: #7a8a9a;
}
.stats-card :deep(.el-statistic__number) {
  font-size: 26px;
  font-weight: 700;
  color: #2c5282;
}

/* 表格卡片 */
:deep(.page-card) {
  border-radius: 12px;
  overflow: hidden;
}

/* 表格居中 */
.table-wrapper {
  display: flex;
  justify-content: center;
}

:deep(.el-table) {
  font-family: 'Noto Sans SC', sans-serif;
  border-radius: 8px;
}
:deep(.el-table th) {
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 13px;
}
:deep(.el-table td) {
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 14px;
  color: #5a6b7a;
}
:deep(.el-table__body tr:last-child td) {
  border-bottom: none;
}

.course-name-link {
  color: #2D8CF0;
  cursor: pointer;
  font-weight: 500;
  transition: color 0.2s;
}
.course-name-link:hover {
  text-decoration: underline;
  color: #409EFF;
}

.credits-num {
  font-weight: 600;
  color: #2D8CF0;
  font-size: 14px;
}

.enroll-time {
  font-size: 13px;
  color: #7a8a9a;
  font-family: 'Inter', sans-serif;
}

.table-footer {
  padding: 18px 0 4px;
  text-align: center;
}
.footer-info {
  font-size: 14px;
  color: #7a8a9a;
}
.footer-info strong {
  font-weight: 600;
}

:deep(.table-row-hover:hover) {
  background-color: #f5f9fd !important;
}
:deep(.el-table__row--striped) {
  background-color: #fafcfd;
}

/* 退课按钮 */
:deep(.el-button--danger) {
  font-weight: 500;
}

/* 空状态 */
:deep(.el-empty__description) {
  color: #9aa4b0;
}
:deep(.el-empty) {
  padding: 32px 0;
}

/* 标签 */
:deep(.tag-sports) {
  background-color: #e0f7fa !important;
  border-color: #b2ebf2 !important;
  color: #4dd0e1 !important;
  font-weight: 500;
  font-size: 12px;
}
:deep(.tag-practice) {
  background-color: #f3e5f5 !important;
  border-color: #e1bee7 !important;
  color: #ba68c8 !important;
  font-weight: 500;
  font-size: 12px;
}
</style>
