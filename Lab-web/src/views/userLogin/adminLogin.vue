<template>
  <div class="user-list-container">
    <el-card>
      <template #header>
        <div class="clearfix">
          <h2>用户管理</h2>
          <div class="header-actions">
            <el-button
              type="primary"
              :icon="House"
              @click="goToMainTable"
            >
              前往桌面
            </el-button>
            <el-button
              type="primary"
              :icon="Refresh"
              @click="fetchUsers"
              :loading="loading"
            >
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <el-table :data="users" stripe style="width: 100%" v-loading="loading">
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="date_joined" label="注册时间">
          <template #default="{ row }">
            {{ formatDate(row.date_joined) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button
              type="danger"
              size="small"
              @click="handleDelete(row.id)"
              :disabled="row.is_superuser"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { getCurrentInstance, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { House, Refresh } from '@element-plus/icons-vue'

defineOptions({ name: 'AdminLogin' })

const router = useRouter()
const users = ref([])
const loading = ref(false)

// 优先使用全局注入的 axios（便于复用拦截器），否则回退到本地 axios
const { appContext } = getCurrentInstance() || {}
const httpClient = appContext?.config?.globalProperties?.$axios || axios

const fetchUsers = async () => {
  loading.value = true
  try {
    const response = await httpClient.get('http://127.0.0.1:8000/users/', {
      headers: {
        Authorization: `Token ${localStorage.getItem('token')}`,
      },
    })
    users.value = response.data
  } catch (error) {
    handleError(error)
  } finally {
    loading.value = false
  }
}

const handleDelete = async (userId) => {
  try {
    await ElMessageBox.confirm('确定要删除该用户吗？', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })

    await httpClient.delete(`http://127.0.0.1:8000/users/${userId}/`, {
      headers: {
        Authorization: `Token ${localStorage.getItem('token')}`,
      },
    })
    ElMessage.success('删除成功')
    fetchUsers()
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      handleError(error)
    }
  }
}

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const handleError = (error) => {
  if (error?.response) {
    const status = error.response.status
    switch (status) {
      case 401:
        ElMessage.error('请重新登录')
        router.push('/login')
        break
      case 403:
        ElMessage.error('没有操作权限')
        break
      default:
        ElMessage.error(`操作失败: ${error.response.data?.detail || '未知错误'}`)
    }
  } else {
    ElMessage.error('网络连接异常')
  }
}

const goToMainTable = () => {
  router.push('/maintable')
}

onMounted(fetchUsers)
</script>

<style scoped>
.user-list-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.clearfix:before,
.clearfix:after {
  display: table;
  content: '';
}
.clearfix:after {
  clear: both;
}

.header-actions {
  display: flex;
  gap: 10px;
}
</style>
