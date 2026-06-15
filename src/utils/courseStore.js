/**
 * 响应式课程数据存储
 * 支持动态修改名额（选课减1、退课加1）
 * 所有组件通过此store获取课程数据，确保名额实时更新
 * 名额数据持久化到localStorage，退出重登后仍保留
 * 跨标签页实时同步：通过 storage 事件监听其他标签页的名额变化
 */
import { reactive, computed } from 'vue'
import { courseData as staticData } from './courseData'

const STORAGE_KEY = 'courseEnrollments'

// 将静态数据转为响应式对象，支持运行时修改 quota/enrolled
const _courses = reactive(
  staticData.map(c => ({ ...c }))
)

// 从localStorage恢复已保存的名额数据
function restoreEnrollments() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return
    const enrollments = JSON.parse(saved)
    for (const course of _courses) {
      const savedData = enrollments[course.id]
      if (savedData !== undefined) {
        // 确保 enrolled 不超过总容量 totalQuota
        const maxEnrolled = course.totalQuota || 100
        course.enrolled = Math.min(savedData.enrolled, maxEnrolled)
        course.quota = maxEnrolled - course.enrolled
      }
    }
  } catch {
    // 数据异常时忽略，使用默认值
  }
}

// 将当前名额数据保存到localStorage
function saveEnrollments() {
  try {
    const enrollments = {}
    for (const course of _courses) {
      enrollments[course.id] = {
        enrolled: course.enrolled,
        quota: course.quota,
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(enrollments))
  } catch {
    // 存储失败时忽略
  }
}

// 初始化时恢复已保存的名额数据
restoreEnrollments()

// 跨标签页实时同步：监听其他标签页的名额变化
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY && e.newValue !== null) {
    try {
      const enrollments = JSON.parse(e.newValue)
      for (const course of _courses) {
        const data = enrollments[course.id]
        if (data !== undefined) {
          const maxEnrolled = course.totalQuota || 100
          course.enrolled = Math.min(data.enrolled, maxEnrolled)
          course.quota = maxEnrolled - course.enrolled
        }
      }
    } catch {
      // 解析失败忽略
    }
  }
})

export function useCourseStore() {
  const allCourses = computed(() => _courses)

  function findById(id) {
    return _courses.find(c => c.id === Number(id)) || null
  }

  function findByIds(ids) {
    return ids
      .map(id => _courses.find(c => c.id === Number(id)))
      .filter(c => c !== undefined)
  }

  /**
   * 选课：名额减1，已选加1
   * @returns {boolean} 是否成功
   */
  function enrollCourse(courseId) {
    const course = _courses.find(c => c.id === Number(courseId))
    if (course && course.quota > 0 && course.enrolled < (course.totalQuota || 100)) {
      course.enrolled++
      course.quota--
      saveEnrollments()
      return true
    }
    return false
  }

  /**
   * 退课：名额加1，已选减1
   * @returns {boolean} 是否成功
   */
  function dropCourseQuota(courseId) {
    const course = _courses.find(c => c.id === Number(courseId))
    if (course && course.enrolled > 0) {
      course.enrolled--
      // 退课恢复名额，但不能超过总容量
      const maxQuota = course.totalQuota || 100
      course.quota = Math.min(course.quota + 1, maxQuota)
      saveEnrollments()
      return true
    }
    return false
  }

  return { allCourses, findById, findByIds, enrollCourse, dropCourse: dropCourseQuota }
}
