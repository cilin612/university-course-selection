<template>
  <div class="course-list-page">
    <h2 style="margin-bottom: 20px;">课程列表</h2>

    <!-- 顶部Tab导航栏：卡片式设计，分类展示 -->
    <div class="tab-nav-area">
      <div
        v-for="tab in tabs"
        :key="tab.name"
        class="tab-nav-item"
        :class="{ active: activeTab === tab.name }"
        @click="switchTab(tab.name)"
      >
        <div class="tab-icon-wrap" :style="{ backgroundColor: tab.bg }">
          <el-icon :size="22" :color="tab.color"><component :is="tab.icon" /></el-icon>
        </div>
        <div class="tab-text">
          <span class="tab-label">{{ tab.label }}</span>
          <span class="tab-count">{{ getTabCount(tab.name) }}门</span>
        </div>
      </div>
    </div>

    <!-- 筛选条件区域 -->
    <el-card class="page-card filter-card">
      <el-row :gutter="16" align="middle">
        <el-col :span="5">
          <el-select
            v-model="selectedTeacher"
            placeholder="授课教师"
            clearable
            style="width: 100%;"
          >
            <el-option label="全部教师" value="" />
            <el-option
              v-for="t in availableTeachers"
              :key="t"
              :label="t"
              :value="t"
            />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-select
            v-model="selectedDay"
            placeholder="上课时间"
            clearable
            style="width: 100%;"
            @change="onDayChange"
          >
            <el-option label="全部时间" value="" />
            <el-option label="周一" value="周一" />
            <el-option label="周二" value="周二" />
            <el-option label="周三" value="周三" />
            <el-option label="周四" value="周四" />
            <el-option label="周五" value="周五" />
          </el-select>
        </el-col>
        <el-col :span="3">
          <el-select
            v-model="selectedPeriod"
            placeholder="节次"
            clearable
            style="width: 100%;"
            :disabled="!selectedDay"
          >
            <el-option label="全部节次" value="" />
            <el-option label="1-2节" value="1-2节" />
            <el-option label="3-4节" value="3-4节" />
            <el-option label="5-6节" value="5-6节" />
            <el-option label="7-8节" value="7-8节" />
            <el-option label="9-10节" value="9-10节" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索名称/课程号"
            clearable
            :prefix-icon="Search"
          />
        </el-col>
        <el-col :span="4">
          <el-select
            v-model="conflictFilter"
            placeholder="冲突筛选"
            clearable
            style="width: 100%;"
          >
            <el-option label="全部课程" value="" />
            <el-option label="仅显示冲突课程" value="conflict" />
            <el-option label="仅显示无冲突课程" value="no-conflict" />
          </el-select>
        </el-col>
        <el-col :span="4">
          <el-button type="default" :icon="Refresh" @click="resetFilters">
            重置
          </el-button>
          <span class="result-count">共 {{ filteredCourses.length }} 门</span>
        </el-col>
      </el-row>
    </el-card>

    <!-- 课程列表表格 -->
    <el-card class="page-card">
      <div v-loading="loading" element-loading-text="正在加载课程列表...">
        <el-table
          :data="pagedCourses"
          stripe
          style="width: 100%;"
          row-class-name="table-row-hover"
          :header-cell-style="{ background: '#f5f7fa', color: '#303133', fontWeight: 'bold' }"
        >
          <el-table-column prop="courseCode" label="课程号" width="100" align="center" />
          <el-table-column prop="courseName" label="课程名称" min-width="170">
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
          <el-table-column prop="teacher" label="授课教师" width="100" align="center" />
          <el-table-column prop="credits" label="学分" width="70" align="center">
            <template #default="{ row }">
              <span class="credits-num">{{ row.credits }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="time" label="上课时间" min-width="140" />
          <el-table-column prop="location" label="上课地点" width="120" align="center" />
          <el-table-column label="课堂容量" width="120" align="center">
            <template #default="{ row }">
              <el-progress
                :percentage="getEnrollPercent(row)"
                :color="getProgressColor(row)"
                :stroke-width="6"
                :show-text="false"
              />
              <span class="quota-text">{{ row.enrolled }}/{{ row.totalQuota }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="quota" label="剩余名额" width="90" align="center">
            <template #default="{ row }">
              <el-tag :type="row.quota > 0 ? 'success' : 'danger'" size="small">
                {{ row.quota > 0 ? row.quota : '已满' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="冲突情况" min-width="180">
            <template #default="{ row }">
              <template v-if="!currentUser">
                <span class="no-login-tip">登录后查看</span>
              </template>
              <template v-else-if="isAlreadySelected(row.id)">
                <div v-if="getConflictInfo(row).hasConflict" class="conflict-info">
                  <el-icon color="#F56C6C"><WarningFilled /></el-icon>
                  <span class="conflict-text">与已选《{{ getConflictInfo(row).conflictCourse }}》冲突</span>
                </div>
                <el-tag v-else type="success" size="small" effect="plain">已选</el-tag>
              </template>
              <template v-else>
                <div v-if="getConflictInfo(row).hasConflict" class="conflict-info">
                  <el-icon color="#E6A23C"><WarningFilled /></el-icon>
                  <span class="conflict-text">与已选《{{ getConflictInfo(row).conflictCourse }}》冲突</span>
                </div>
                <span v-else class="no-conflict-text">无冲突</span>
              </template>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="110" align="center" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="small"
                :icon="View"
                :disabled="row.quota <= 0"
                @click="goToDetail(row.id)"
              >
                查看
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页器 -->
        <div class="pagination-wrap">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[8, 12, 16, 20]"
            :total="filteredCourses.length"
            layout="total, sizes, prev, pager, next, jumper"
            background
            @size-change="handleSizeChange"
          />
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, inject, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Refresh, View, Search, WarningFilled, Reading, Collection, Notebook, Monitor, Basketball, Suitcase, Flag } from '@element-plus/icons-vue'
import { useCourseStore } from '@/utils/courseStore'
import { isTimeOverlap } from '@/utils/conflictCheck'

const router = useRouter()
const currentUser = inject('currentUser')
const selectedCourses = inject('selectedCourses')
const { allCourses } = useCourseStore()
const loading = ref(false)

// ========== Tab 导航定义 ==========
const tabs = [
  { name: '专业必修课', label: '专业必修', icon: 'Reading', bg: '#e8f4fd', color: '#2D8CF0' },
  { name: '专业选修课', label: '专业选修', icon: 'Collection', bg: '#e8f8e8', color: '#67C23A' },
  { name: '通识课', label: '通识课', icon: 'Notebook', bg: '#fff3e0', color: '#E6A23C' },
  { name: '思政课', label: '思政课', icon: 'Flag', bg: '#fde8e8', color: '#E53E3E' },
  { name: '体育课', label: '体育课', icon: 'Basketball', bg: '#e0f7fa', color: '#00BCD4' },
  { name: '实践课', label: '实践课', icon: 'Suitcase', bg: '#ede7f6', color: '#7C4DFF' },
]

// Tab
const activeTab = ref('专业必修课')

// 筛选条件
const selectedTeacher = ref('')
const selectedDay = ref('')
const selectedPeriod = ref('')
const searchKeyword = ref('')
const conflictFilter = ref('')

function onDayChange() {
  if (!selectedDay.value) selectedPeriod.value = ''
}

// 分页
const currentPage = ref(1)
const pageSize = ref(12)

// 每个Tab下的课程数量
function getTabCount(tabName) {
  return allCourses.value.filter(c => c.type === tabName).length
}

// Tab切换
function switchTab(name) {
  activeTab.value = name
  currentPage.value = 1
  selectedTeacher.value = ''
  selectedDay.value = ''
  selectedPeriod.value = ''
  searchKeyword.value = ''
  conflictFilter.value = ''
}

// 教师列表
const availableTeachers = computed(() => {
  const teachers = new Set()
  allCourses.value.forEach(c => {
    if (c.type === activeTab.value) teachers.add(c.teacher)
  })
  return Array.from(teachers).sort()
})

// 是否已选
function isAlreadySelected(courseId) {
  return selectedCourses.value?.some(c => c.id === courseId)
}

// 冲突检测：检测该课程与已选课程是否有时间冲突（排除自身）
function getConflictInfo(course) {
  if (!selectedCourses.value?.length) return { hasConflict: false, conflictCourse: '' }
  const times = (course.time || '').split(',').map(t => t.trim()).filter(t => t)
  for (const sc of selectedCourses.value) {
    // 跳过自身比较
    if (sc.id === course.id) continue
    const scTimes = (sc.time || '').split(',').map(t => t.trim()).filter(t => t)
    for (const t1 of times) {
      for (const t2 of scTimes) {
        if (isTimeOverlap(t1, t2)) {
          return { hasConflict: true, conflictCourse: sc.courseName }
        }
      }
    }
  }
  return { hasConflict: false, conflictCourse: '' }
}

// 多条件筛选
const filteredCourses = computed(() => {
  let result = allCourses.value.filter(c => c.type === activeTab.value)

  if (selectedTeacher.value) result = result.filter(c => c.teacher === selectedTeacher.value)
  if (selectedDay.value) {
    result = result.filter(c => c.time.includes(selectedDay.value))
    if (selectedPeriod.value) {
      result = result.filter(c => c.time.includes(selectedPeriod.value))
    }
  }
  if (searchKeyword.value) {
    const kw = searchKeyword.value.toLowerCase()
    result = result.filter(c =>
      c.courseName.toLowerCase().includes(kw) || c.courseCode.toLowerCase().includes(kw)
    )
  }

  // 冲突筛选
  if (conflictFilter.value === 'conflict') {
    result = result.filter(c => getConflictInfo(c).hasConflict)
  } else if (conflictFilter.value === 'no-conflict') {
    result = result.filter(c => !isAlreadySelected(c.id) && !getConflictInfo(c).hasConflict)
  }

  return result
})

// 分页数据
const pagedCourses = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredCourses.value.slice(start, start + pageSize.value)
})

// 容量百分比
function getEnrollPercent(row) {
  return row.totalQuota > 0 ? Math.round((row.enrolled / row.totalQuota) * 100) : 0
}

// 进度条颜色
function getProgressColor(row) {
  const pct = getEnrollPercent(row)
  if (pct >= 90) return '#F56C6C'
  if (pct >= 60) return '#E6A23C'
  return '#67C23A'
}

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

function resetFilters() {
  selectedTeacher.value = ''
  selectedDay.value = ''
  selectedPeriod.value = ''
  searchKeyword.value = ''
  conflictFilter.value = ''
  currentPage.value = 1
}

function handleSizeChange() {
  currentPage.value = 1
}

function goToDetail(courseId) {
  router.push(`/course/${courseId}`)
}

onMounted(() => {
  loading.value = true
  setTimeout(() => { loading.value = false }, 300)
})
</script>

<style scoped>
.course-list-page {
  max-width: 1500px;
  margin: 0 auto;
}

/* ====== 卡片式Tab导航 ====== */
.tab-nav-area {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.tab-nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 20px;
  background: #ffffff;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.25s ease;
  border: 2px solid transparent;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  min-width: 140px;
  flex: 1;
}

.tab-nav-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
}

.tab-nav-item.active {
  border-color: #2D8CF0;
  box-shadow: 0 4px 16px rgba(45, 140, 240, 0.2);
  background: #f0f7ff;
}

.tab-icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.tab-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.tab-label {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  white-space: nowrap;
}

.tab-count {
  font-size: 12px;
  color: #909399;
}

/* ====== 筛选区 ====== */
.filter-card {
  margin-bottom: 16px;
}

.result-count {
  margin-left: 10px;
  font-size: 13px;
  color: #909399;
}

/* ====== 表格 ====== */
.course-name-link {
  color: #2D8CF0;
  cursor: pointer;
  font-weight: 500;
}

.course-name-link:hover {
  text-decoration: underline;
  color: #409EFF;
}

.credits-num {
  font-weight: 400;
  color: #2D8CF0;
}

.quota-text {
  display: block;
  font-size: 12px;
  color: #606266;
  margin-top: 2px;
  text-align: center;
}

/* 冲突信息 */
.conflict-info {
  display: flex;
  align-items: center;
  gap: 4px;
}

.conflict-text {
  font-size: 12px;
  color: #E6A23C;
  white-space: nowrap;
}

.no-conflict-text {
  font-size: 12px;
  color: #67C23A;
}

.no-login-tip {
  font-size: 12px;
  color: #c0c4cc;
}

/* 分页 */
.pagination-wrap {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

:deep(.table-row-hover:hover) {
  background-color: #ecf5ff !important;
}

/* 体育课湖蓝标签 */
:deep(.tag-sports) {
  background-color: #e0f7fa !important;
  border-color: #b2ebf2 !important;
  color: #4dd0e1 !important;
  font-weight: 500;
  font-size: 12px;
}
/* 实践课紫色标签 */
:deep(.tag-practice) {
  background-color: #f3e5f5 !important;
  border-color: #e1bee7 !important;
  color: #ba68c8 !important;
  font-weight: 500;
  font-size: 12px;
}
</style>
