<template>
  <div class="timetable-page">
    <h2 class="page-title">个人课表</h2>

    <!-- 未登录状态 -->
    <el-card class="page-card" v-if="!currentUser">
      <el-empty description="请先登录后查看课表">
        <el-button type="primary" @click="goToLogin">前往登录</el-button>
      </el-empty>
    </el-card>

    <!-- 已登录状态 -->
    <template v-else>
      <!-- 课表统计信息 -->
      <el-card class="page-card stats-card">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-statistic title="已选课程" :value="courseCount" suffix="门" />
          </el-col>
          <el-col :span="6">
            <el-statistic title="总学分" :value="totalCredits" suffix="/32" />
          </el-col>
          <el-col :span="12">
            <el-alert
              v-if="conflictWarnings.length > 0"
              :title="`检测到 ${conflictWarnings.length} 个时间冲突`"
              type="warning"
              :description="conflictWarnings.join('；')"
              show-icon
              :closable="false"
            />
            <el-alert
              v-else
              title="暂无时间冲突"
              type="success"
              show-icon
              :closable="false"
            />
          </el-col>
        </el-row>
      </el-card>

      <!-- 课表展示 - CSS Grid实现7列×6行的标准周课表 -->
      <el-card class="page-card">
        <div class="timetable-grid">
          <!-- 表头行 -->
          <div class="grid-header time-col">时间</div>
          <div class="grid-header" v-for="(day, di) in weekDays" :key="day">{{ day }}</div>

          <!-- 5个时间段行（1-2节至9-10节） -->
          <template v-for="(period, pi) in timePeriods" :key="period.label">
            <div class="grid-time">{{ period.label }}</div>
            <!-- 空白格子容器（position: relative，作为课程块的定位参考） -->
            <div
              v-for="(day, di) in weekDays"
              :key="`${day}-${period.label}`"
              class="grid-cell"
            >
              <!-- 课程块（绝对定位填满格子） -->
              <template v-for="item in cellCourseMap[`${di}-${pi}`]" :key="item.course.id">
                <div
                  class="course-block"
                  :style="{ backgroundColor: getCourseColor(item.course.type) }"
                  @click.stop="showCourseDetail(item.course)"
                >
                  <div class="course-block-name">{{ item.course.courseName }}</div>
                  <div class="course-block-info">{{ item.course.teacher }}</div>
                  <div class="course-block-info">{{ item.course.location }}</div>
                </div>
              </template>
            </div>
          </template>
        </div>
      </el-card>

      <!-- 图例说明 -->
      <el-card class="page-card">
        <div class="legend-area">
          <span class="legend-title">图例：</span>
          <span class="legend-item">
            <span class="legend-color" style="background-color: #2D8CF0;"></span> 专业必修课
          </span>
          <span class="legend-item">
            <span class="legend-color" style="background-color: #67C23A;"></span> 专业选修课
          </span>
          <span class="legend-item">
            <span class="legend-color" style="background-color: #E6A23C;"></span> 通识课
          </span>
          <span class="legend-item">
            <span class="legend-color" style="background-color: #E53E3E;"></span> 思政课
          </span>
          <span class="legend-item">
            <span class="legend-color" style="background-color: #00BCD4;"></span> 体育课
          </span>
          <span class="legend-item">
            <span class="legend-color" style="background-color: #7C4DFF;"></span> 实践课
          </span>
        </div>
      </el-card>
    </template>

    <!-- 课程详情弹窗 -->
    <el-dialog v-model="dialogVisible" :title="selectedCourseDetail?.courseName" width="500px">
      <template v-if="selectedCourseDetail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="课程类型">{{ selectedCourseDetail.type }}</el-descriptions-item>
          <el-descriptions-item label="授课教师">{{ selectedCourseDetail.teacher }}</el-descriptions-item>
          <el-descriptions-item label="学分">{{ selectedCourseDetail.credits }}</el-descriptions-item>
          <el-descriptions-item label="时间">{{ selectedCourseDetail.time }}</el-descriptions-item>
          <el-descriptions-item label="地点">{{ selectedCourseDetail.location }}</el-descriptions-item>
          <el-descriptions-item label="剩余名额">{{ selectedCourseDetail.quota }}</el-descriptions-item>
        </el-descriptions>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
/**
 * 个人课表页 Timetable.vue
 * 功能：已选课程可视化展示 + 冲突提示
 *
 * 对应论文要求3：课表展示与选课冲突的前端校验（论文重点）
 * 1. 课表布局：CSS Grid实现7列×6行的标准周课表
 *    - 列：80px时间列 + 等宽周一至周五列
 *    - 行：50px表头行 + 等高5个时间段行（1-2节至9-10节）
 * 2. 数据映射：timeToGridPosition函数将"周一 1-2节"格式转换为grid-row和grid-column属性
 * 3. 冲突检测：实现三层前端校验（在conflictCheck.js中）
 * 4. 冲突时返回精准错误信息
 */
import { ref, computed, inject } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()
const currentUser = inject('currentUser')
const selectedCourses = inject('selectedCourses')

const dialogVisible = ref(false)
const selectedCourseDetail = ref(null)

// 周一到周五
const weekDays = ['周一', '周二', '周三', '周四', '周五']

// 5个时间段
const timePeriods = [
  { label: '1-2节', start: 1, end: 2 },
  { label: '3-4节', start: 3, end: 4 },
  { label: '5-6节', start: 5, end: 6 },
  { label: '7-8节', start: 7, end: 8 },
  { label: '9-10节', start: 9, end: 10 }
]

// 总学分
const totalCredits = computed(() => {
  return selectedCourses.value?.reduce((sum, c) => sum + (c.credits || 0), 0) || 0
})

// 已选课程数量
const courseCount = computed(() => selectedCourses.value?.length || 0)

/**
 * 对应论文要求3：timeToGridPosition函数
 * 将"周四 7-8节"格式转换为{ dayIndex, periodIndex }结构化数据
 */
function timeToGridPosition(timeStr) {
  const str = (timeStr || '').trim()
  // 匹配 "周X N-M节" 格式
  const match = str.match(/周([一二三四五])\s*(\d+)-(\d+)节/)
  if (!match) return null
  const dayMap = { '一': 0, '二': 1, '三': 2, '四': 3, '五': 4 }
  const dayIndex = dayMap[match[1]]
  const start = parseInt(match[2])
  const end = parseInt(match[3])
  if (dayIndex === undefined || isNaN(start) || isNaN(end)) return null

  // 找到对应的periodIndex
  const periodIndex = timePeriods.findIndex(p => p.start === start && p.end === end)
  if (periodIndex === -1) return null

  return { dayIndex, periodIndex }
}

// 课表单元格课程映射（computed，响应式更新）
const cellCourseMap = computed(() => {
  const map = {}
  timePeriods.forEach((_, pi) => {
    weekDays.forEach((_, di) => {
      map[`${di}-${pi}`] = []
    })
  })

  selectedCourses.value?.forEach(course => {
    const timeParts = (course.time || '').split(',').map(t => t.trim())
    timeParts.forEach(timeStr => {
      const pos = timeToGridPosition(timeStr)
      if (pos) {
        const key = `${pos.dayIndex}-${pos.periodIndex}`
        if (map[key]) {
          map[key].push({ course, timeStr })
        }
      }
    })
  })
  return map
})

// 检测时间冲突（课表展示用）
const conflictWarnings = computed(() => {
  const warnings = []
  const checked = new Set()
  selectedCourses.value.forEach((courseA, i) => {
    const timesA = (courseA.time || '').split(',').map(t => t.trim()).filter(t => t)
    selectedCourses.value.forEach((courseB, j) => {
      if (i >= j) return
      const key = `${Math.min(courseA.id, courseB.id)}-${Math.max(courseA.id, courseB.id)}`
      if (checked.has(key)) return
      const timesB = (courseB.time || '').split(',').map(t => t.trim()).filter(t => t)
      for (const ta of timesA) {
        for (const tb of timesB) {
          const posA = timeToGridPosition(ta)
          const posB = timeToGridPosition(tb)
          if (posA && posB && posA.day === posB.day &&
              posA.start <= posB.end && posB.start <= posA.end) {
            warnings.push(`《${courseA.courseName}》（${ta}）与《${courseB.courseName}》（${tb}）时间冲突`)
            checked.add(key)
          }
        }
      }
    })
  })
  return warnings
})

// 课程类型颜色映射
function getCourseColor(type) {
  const colors = {
    '专业必修课': '#2D8CF0',
    '专业选修课': '#67C23A',
    '通识课': '#E6A23C',
    '思政课': '#E53E3E',
    '体育课': '#00BCD4',
    '实践课': '#7C4DFF',
  }
  return colors[type] || '#909399'
}

function showCourseDetail(course) {
  selectedCourseDetail.value = course
  dialogVisible.value = true
}

function goToLogin() {
  router.push('/profile')
}
</script>

<style scoped>
.timetable-page {
  max-width: 1200px;
  margin: 0 auto;
}

.page-title {
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 20px;
  font-weight: 600;
  color: #1a2a3a;
  margin: 0 0 20px;
}

.stats-card {
  margin-bottom: 16px;
}
.stats-card :deep(.el-statistic__head) {
  font-size: 13px;
  font-weight: 500;
  color: #7a8a9a;
}
.stats-card :deep(.el-statistic__number) {
  font-size: 24px;
  font-weight: 700;
}

/**
 * 对应论文要求3：CSS Grid实现7列×6行的标准周课表
 */
.timetable-grid {
  display: grid;
  grid-template-columns: 80px repeat(5, 1fr);
  grid-template-rows: 50px repeat(5, 80px);
  gap: 2px;
  background-color: #e0e6ee;
  border: 2px solid #e0e6ee;
  border-radius: 12px;
  overflow: hidden;
}

.grid-header {
  background: linear-gradient(180deg, #3a7bd5 0%, #2D8CF0 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  font-weight: 600;
  font-family: 'Noto Sans SC', sans-serif;
  letter-spacing: 1px;
}

.time-col {
  background: linear-gradient(180deg, #5182b8 0%, #3a7bd5 100%);
}

.grid-time {
  background-color: #ecf5ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: #2D8CF0;
  font-weight: 600;
}

.grid-cell {
  background-color: #ffffff;
  padding: 2px;
  overflow: hidden;
  cursor: pointer;
  transition: background-color 0.2s;
  position: relative;
  min-height: 60px;
}

.grid-cell:hover {
  background-color: #f5f7fa;
}

.course-block {
  border-radius: 8px;
  padding: 6px 8px;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  overflow: hidden;
  height: calc(100% - 4px);
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.course-block:hover {
  transform: scale(1.03);
  box-shadow: 0 3px 10px rgba(0,0,0,0.18);
}

.course-block-name {
  font-weight: 600;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 2px;
}

.course-block-info {
  font-size: 11px;
  opacity: 0.92;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 400;
}

.legend-area {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.legend-title {
  font-weight: 600;
  font-size: 14px;
  color: #1a2a3a;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #5a6b7a;
}

.legend-color {
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 3px;
}
</style>
