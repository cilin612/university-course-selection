/**
 * 【论文必贴代码】
 * 选课冲突检测核心模块
 * 对应论文要求3和论文要求6：课表冲突检测核心代码
 *
 * 选课流程时序图（7个步骤）：
 * 步骤1：用户点击"选课"按钮
 * 步骤2：前端获取当前用户ID和课程ID
 * 步骤3：调用冲突检测函数checkCourseConflict进行三层校验
 * 步骤4：冲突 → 弹出错误提示，终止流程
 * 步骤5：无冲突 → 调用选课提交接口selectCourse(userId, courseId)
 * 步骤6：更新localStorage中的selectedCourseIds数组
 * 步骤7：提示选课成功，自动跳转到个人课表页
 */

/**
 * 辅助函数：判断两个时间段是否重叠
 * @param {string} time1 - 时间段1，如"周一 1-2节"
 * @param {string} time2 - 时间段2，如"周一 1-2节"
 * @returns {boolean} 是否重叠
 */
export function isTimeOverlap(time1, time2) {
  // 将时间字符串解析为结构化数据，支持"周一 1-2节"格式
  const parseTime = (timeStr) => {
    const match = timeStr.trim().match(/^(周[一二三四五])\s*(\d+)-(\d+)节?$/)
    if (!match) return null
    return { day: match[1], start: parseInt(match[2]), end: parseInt(match[3]) }
  }

  const t1 = parseTime(time1)
  const t2 = parseTime(time2)
  if (!t1 || !t2) return false

  // 必须是同一天才可能冲突
  if (t1.day !== t2.day) return false

  // 节次区间重叠判断：两个区间 [start1, end1] 和 [start2, end2] 有交集
  return t1.start <= t2.end && t2.start <= t1.end
}

/**
 * 【论文必贴代码 - 核心函数】
 * 选课冲突检测函数 - 实现三层前端校验
 *
 * 三层校验逻辑：
 * 第一层：学分上限校验（总学分 ≤ 32分）
 * 第二层：剩余名额校验（剩余名额 > 0）
 * 第三层：时间冲突校验（支持多时间段课程，如"周一 1-2节,周三 3-4节"）
 *
 * @param {Object} newCourse - 新选择课程对象（包含完整课程信息）
 * @param {Array} selectedCourses - 已选课程完整对象数组
 * @returns {{ conflict: boolean, message: string }} 冲突检测结果
 */
export function checkCourseConflict(newCourse, selectedCourses) {
  // ========== 第一层校验：学分上限校验 ==========
  // 计算已选课程总学分
  const currentTotalCredits = selectedCourses.reduce((sum, course) => sum + (course.credits || 0), 0)
  // 加上新课程的学分后判断是否超过32分上限
  if (currentTotalCredits + (newCourse.credits || 0) > 32) {
    return {
      conflict: true,
      message: '已到达选课学分上限'
    }
  }

  // ========== 第二层校验：剩余名额校验 ==========
  // 判断课程的剩余名额是否大于0
  const remainingQuota = newCourse.quota || 0
  if (remainingQuota <= 0) {
    return {
      conflict: true,
      message: `课程《${newCourse.courseName}》已选满，剩余名额为0，无法继续选课`
    }
  }

  // ========== 第三层校验：时间冲突校验 ==========
  // 支持多时间段课程，例如"周一 1-2节,周三 3-4节"
  // 将新课程的时间按逗号分割，得到多个时间段
  const newCourseTimes = (newCourse.time || '').split(',').map(t => t.trim()).filter(t => t)

  // 遍历已选课程，逐一进行时间冲突检测
  for (const selectedCourse of selectedCourses) {
    // 将已选课程的时间也按逗号分割
    const selectedTimes = (selectedCourse.time || '').split(',').map(t => t.trim()).filter(t => t)

    // 双重循环：新课程的每个时间段 vs 已选课程的每个时间段
    for (const newTime of newCourseTimes) {
      for (const selectedTime of selectedTimes) {
        if (isTimeOverlap(newTime, selectedTime)) {
          // 发现时间冲突，返回精准错误信息
          return {
            conflict: true,
            message: `与《${selectedCourse.courseName}》（${selectedTime}）时间冲突，请重新选择`
          }
        }
      }
    }
  }

  // 三层校验全部通过，无冲突
  return {
    conflict: false,
    message: ''
  }
}
