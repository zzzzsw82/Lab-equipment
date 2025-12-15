<template>
  <el-container class="main-container">
    <el-aside width="240px" class="sidebar">
      <div class="system-title">
        <el-icon><Platform /></el-icon>
        <span>实验室设备管理系统</span>
      </div>

      <el-menu
        router
        :default-active="defaultActive"
        background-color="#304156"
        text-color="#fff"
        active-text-color="#409EFF"
      >
        <el-sub-menu index="devices">
          <template #title>
            <el-icon><Management /></el-icon>
            <span>设备管理</span>
          </template>
          <el-menu-item index="/maintable/list">
            <el-icon><Tickets /></el-icon>
            <span>设备列表</span>
          </el-menu-item>
          <el-menu-item index="/maintable/edit">
            <el-icon><Edit /></el-icon>
            <span>修改设备信息</span>
          </el-menu-item>
        </el-sub-menu>

        <el-menu-item index="/maintable/tracking">
          <el-icon><MapLocation /></el-icon>
          <span>路径追踪</span>
        </el-menu-item>

        <el-menu-item index="/maintable/warning">
          <el-icon><WarningFilled /></el-icon>
          <span>报警管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="main-header">
        <div class="header-right">
          <el-badge :is-dot="hasAlarm" class="alarm-badge">
            <el-icon><Bell /></el-icon>
          </el-badge>
          <el-dropdown>
            <span class="user-info">
              <el-avatar :size="32" :src="userAvatar" />
              <span class="username">{{ username }}</span>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, getCurrentInstance, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Bell, Edit, Management, MapLocation, Platform, Tickets, WarningFilled } from '@element-plus/icons-vue'

defineOptions({ name: 'MainTable' })

const route = useRoute()
const router = useRouter()

const hasAlarm = ref(false)
const userAvatar = ref('')

const username = computed(() => {
  const instance = getCurrentInstance()
  const store = instance?.appContext?.config?.globalProperties?.$store
  return store?.state?.auth?.user?.name || '未知用户'
})

const defaultActive = computed(() => route.path)

const logout = () => {
  router.push('/login')
}
</script>

<style scoped>
.main-container {
  height: 100vh;
}

.sidebar {
  background-color: #304156;
  transition: width 0.3s;
}

.system-title {
  height: 60px;
  display: flex;
  align-items: center;
  padding-left: 20px;
  color: #fff;
  font-size: 18px;
  background-color: #2b2f3a;
  gap: 10px;
}

.main-header {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  border-bottom: 1px solid #e6e6e6;
  background: #fff;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.alarm-badge {
  font-size: 20px;
  cursor: pointer;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.username {
  font-weight: 500;
}

.main-content {
  background-color: #f5f7fa;
  padding: 20px;
  min-height: calc(100vh - 60px);
}

/* Code migrated to Vue3 + Element Plus by Codex */
</style>
