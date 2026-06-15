/**
 * 课程API接口层
 * 前端与后端交互的接口设计及加载动画
 *
 * 接口设计思路：
 * 1. 独立接口层设计，将API请求与业务逻辑分离，便于后期对接真实后端
 * 2. 使用setTimeout模拟300ms网络延迟，还原真实异步请求体验
 * 3. 返回标准RESTful格式 { code: 200, data: {}, message: 'success' }
 * 4. 异步请求流程：调用接口 → loading状态 → 模拟延迟 → 返回结果
 */
import { courseData } from '@/utils/courseData'

/**
 * 课程列表查询接口
 * 支持多条件筛选参数：type（课程类型）、teacher（教师）、time（上课时间）
 * 异步请求流程：接收筛选参数 → 设置loading → 模拟300ms延迟 → 筛选数据 → 返回结果
 * @param {Object} params - 筛选参数 { type, teacher, time }
 * @returns {Promise<{code: number, data: Array, message: string}>}
 */
export function getCourseList(params = {}) {
  return new Promise((resolve) => {
    setTimeout(() => {
      let result = [...courseData]
      // 按课程类型筛选
      if (params.type) {
        result = result.filter(c => c.type === params.type)
      }
      // 按教师筛选
      if (params.teacher) {
        result = result.filter(c => c.teacher === params.teacher)
      }
      // 按上课时间筛选（模糊匹配）
      if (params.time) {
        result = result.filter(c => c.time.includes(params.time))
      }
      resolve({
        code: 200,
        data: result,
        message: 'success'
      })
    }, 300) // 模拟300ms网络延迟
  })
}

/**
 * 选课提交接口
 * 异步请求流程：接收userId和courseId → 设置loading → 模拟300ms延迟 → 返回成功结果
 * @param {number} userId - 用户ID
 * @param {number} courseId - 课程ID
 * @returns {Promise<{code: number, data: Object, message: string}>}
 */
export function selectCourse(userId, courseId) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const course = courseData.find(c => c.id === courseId)
      if (!course) {
        resolve({ code: 404, data: null, message: '课程不存在' })
        return
      }
      // 选课成功，返回选课信息
      resolve({
        code: 200,
        data: {
          userId,
          courseId,
          courseName: course.courseName,
          selectTime: new Date().toLocaleString()
        },
        message: '选课成功'
      })
    }, 300) // 模拟300ms网络延迟
  })
}

/**
 * 退课提交接口
 * 异步请求流程：接收userId和courseId → 设置loading → 模拟300ms延迟 → 返回成功结果
 * @param {number} userId - 用户ID
 * @param {number} courseId - 课程ID
 * @returns {Promise<{code: number, data: Object, message: string}>}
 */
export function dropCourse(userId, courseId) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const course = courseData.find(c => c.id === courseId)
      resolve({
        code: 200,
        data: {
          userId,
          courseId,
          courseName: course ? course.courseName : '未知课程',
          dropTime: new Date().toLocaleString()
        },
        message: '退课成功'
      })
    }, 300) // 模拟300ms网络延迟
  })
}

/**
 * 个人课表查询接口
 * 异步请求流程：接收userId → 设置loading → 模拟300ms延迟 → 返回课表数据
 * @param {number} userId - 用户ID
 * @returns {Promise<{code: number, data: Array, message: string}>}
 */
export function getTimetable(userId) {
  return new Promise((resolve) => {
    setTimeout(() => {
      // 从localStorage获取已选课程ID，再匹配完整课程信息
      const stored = localStorage.getItem('selectedCourseIds')
      const courseIds = stored ? JSON.parse(stored) : []
      const courses = courseIds
        .map(id => courseData.find(c => c.id === id))
        .filter(c => c !== undefined)

      resolve({
        code: 200,
        data: {
          userId,
          courses,
          totalCredits: courses.reduce((sum, c) => sum + c.credits, 0)
        },
        message: 'success'
      })
    }, 300)
  })
}
