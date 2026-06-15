/**
 * localStorage工具函数模块
 * 对应论文要求5：localStorage模拟登录与数据持久化
 * 仅存储已选课程ID数组selectedCourseIds，不存储完整课程对象
 * 页面刷新时自动从localStorage读取数据恢复全局状态
 */

// 对应论文要求5-条款：基础存储函数封装
// 设置localStorage
export function setStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error('localStorage存储失败:', e)
  }
}

// 获取localStorage
export function getStorage(key) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : null
  } catch (e) {
    console.error('localStorage读取失败:', e)
    return null
  }
}

// 删除localStorage指定key
export function removeStorage(key) {
  try {
    localStorage.removeItem(key)
  } catch (e) {
    console.error('localStorage删除失败:', e)
  }
}

// 对应论文要求5-条款：用户信息存储与读取
// 获取当前登录用户信息
export function getCurrentUser() {
  return getStorage('currentUser')
}

// 设置当前登录用户信息（登录成功后调用）
// 存储结构：{ userId, name, studentId }
export function setCurrentUser(user) {
  setStorage('currentUser', user)
}

// 清除当前登录用户信息（退出登录时调用）
export function clearCurrentUser() {
  removeStorage('currentUser')
}

// 对应论文要求5-条款：仅存储已选课程ID数组，不存储完整课程对象
// 获取已选课程ID数组（按用户隔离）
export function getSelectedCourseIds(userId) {
  return getStorage(`selectedCourseIds_${userId}`) || []
}

// 设置已选课程ID数组（按用户隔离）
// 严格按照论文要求，仅存储ID数组到localStorage
export function setSelectedCourseIds(userId, courseIds) {
  setStorage(`selectedCourseIds_${userId}`, courseIds)
}

// 清除已选课程ID数组（退出登录时调用）
export function clearSelectedCourseIds(userId) {
  removeStorage(`selectedCourseIds_${userId}`)
}

// 选课时间戳存储（按用户隔离）：{ [courseId]: timestamp }
export function getSelectedCourseTimestamps(userId) {
  return getStorage(`selectedCourseTimestamps_${userId}`) || {}
}
export function setSelectedCourseTimestamps(userId, timestamps) {
  setStorage(`selectedCourseTimestamps_${userId}`, timestamps)
}
export function removeCourseTimestamp(userId, courseId) {
  const timestamps = getSelectedCourseTimestamps(userId)
  delete timestamps[courseId]
  setSelectedCourseTimestamps(userId, timestamps)
}
