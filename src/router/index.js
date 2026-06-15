/**
 * 路由配置文件
 * 对应论文：配置6个页面的路由，history模式，路由懒加载
 * 添加全局前置路由守卫，实现未登录跳转
 * 课程详情页接收courseId路由参数
 */
import { createRouter, createWebHashHistory } from 'vue-router'

// 路由懒加载 - 6个页面按需加载
const Home = () => import('@/views/Home.vue')
const CourseList = () => import('@/views/CourseList.vue')
const CourseDetail = () => import('@/views/CourseDetail.vue')
const Timetable = () => import('@/views/Timetable.vue')
const SelectionRecord = () => import('@/views/SelectionRecord.vue')
const Profile = () => import('@/views/Profile.vue')
const Guide = () => import('@/views/Guide.vue')

// 路由与页面对应关系：
// / → 首页Home.vue：系统入口，功能介绍，快速跳转按钮
// /courses → 课程列表页CourseList.vue：课程浏览+多条件筛选
// /course/:courseId → 课程详情页CourseDetail.vue：课程信息展示+选课操作（路由传参courseId）
// /timetable → 个人课表页Timetable.vue：已选课程可视化展示+冲突提示
// /records → 选课记录页SelectionRecord.vue：已选课程列表+退课操作
// /profile → 个人中心页Profile.vue：模拟登录/退出+用户信息展示
const routes = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { title: '首页' }
  },
  {
    path: '/courses',
    name: 'CourseList',
    component: CourseList,
    meta: { title: '课程列表' }
  },
  {
    path: '/course/:courseId',
    name: 'CourseDetail',
    component: CourseDetail,
    meta: { title: '课程详情' }
  },
  {
    path: '/timetable',
    name: 'Timetable',
    component: Timetable,
    meta: { title: '个人课表', requiresAuth: true }
  },
  {
    path: '/records',
    name: 'SelectionRecord',
    component: SelectionRecord,
    meta: { title: '选课记录', requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: Profile,
    meta: { title: '个人中心' }
  },
  {
    path: '/guide',
    name: 'Guide',
    component: Guide,
    meta: { title: '操作指南' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 全局前置路由守卫：未登录用户访问课表/选课记录时，自动跳转到个人中心（登录页）
router.beforeEach((to, from, next) => {
  // 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - 大学在线选课系统` : '大学在线选课系统'

  // 需要登录验证的页面（不包括Profile本身，避免死循环）
  if (to.meta.requiresAuth && to.name !== 'Profile') {
    // 直接从localStorage读取，确保数据同步
    let currentUser = null
    try {
      const raw = localStorage.getItem('currentUser')
      currentUser = raw ? JSON.parse(raw) : null
    } catch (e) {
      currentUser = null
    }
    if (!currentUser) {
      next({ name: 'Profile', query: { redirect: to.fullPath } })
      return
    }
  }
  next()
})

export default router
