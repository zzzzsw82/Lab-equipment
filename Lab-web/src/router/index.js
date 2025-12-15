//所有的路由引入区域
import MainTable from '@/views/Data/mainTable.vue'

import DeviceAdd from '@/views/Data/Add/deviceAdd.vue'
import DeviceDelete from '@/views/Data/Delete/deviceDelete.vue'
import DeviceEdit from '@/views/Data/Edit/deviceEdit.vue'
import DeviceReset from '@/views/Data/Edit/deviceReset.vue'

import PathTracking from '@/views/pathTracking/pathTracking.vue'
import WarningManage from '@/views/warning/warning.vue'

import AdminLogin from '@/views/userLogin/adminLogin.vue'
import UserLogin from '@/views/userLogin/userLogin.vue'
import UserRegister from '@/views/userRegister/userRegister.vue'

import { createRouter, createWebHistory } from 'vue-router'


//开始绑定路由器
const routes=[
// 1) 默认打开跳到登录页（
  {path:"/",redirect:"/login"},

// 2) 登录/注册
  {path:'/login',name:'login',component:UserLogin},
  {path:'/admin-Login',name:'adminLogin',component:AdminLogin},
 { path: '/register', name: 'register', component: UserRegister },

// 3) 主页面（父路由）+ 子页面
  {
    path: '/maintable',
    name: 'maintable',
    component: MainTable,
    children: [
      { path: '', redirect: '/maintable/list' },
      { path: 'list', name: 'device-list', component: DeviceEdit },
      { path: 'adding', name: 'device-adding', component: DeviceAdd },
      { path: 'edit', name: 'device-edit', component: DeviceEdit },
      { path: 'deleting', name: 'device-deleting', component: DeviceDelete },
      { path: 'tracking', name: 'path-tracking', component: PathTracking },
      { path: 'warning', name: 'warning', component: WarningManage },
      { path:'resetting',name:'device-resetting',component:DeviceReset},
    ],
  },
]

//创建路由器
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})
export default router
