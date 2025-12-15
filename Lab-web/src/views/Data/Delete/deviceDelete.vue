<template>
  <div class="delete-container">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>设备删除</h2>
          <p class="sub-title">请勾选需要删除的设备</p>
        </div>
      </template>

      <el-table
        :data="equipments"
        stripe
        style="width: 100%"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="rfid_tag" label="RFID编号" />
        <el-table-column prop="name" label="设备名称" />
        <el-table-column prop="model" label="设备型号" />
        <el-table-column label="所属实验室">
          <template #default="{ row }">
            {{ row.lab?.room_number ? `实验室#${row.lab.room_number}` : '未分配' }}
          </template>
        </el-table-column>
      </el-table>

      <div class="action-buttons">
        <el-button @click="handleCancel">取消</el-button>
        <el-button
          type="danger"
          @click="handleBulkDelete"
          :disabled="selectedIds.length === 0"
          :loading="deleting"
        >
          确认删除 (已选 {{ selectedIds.length }} 项)
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { getCurrentInstance, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'

defineOptions({ name: 'EquipmentDelete' })

const router = useRouter()
const equipments = ref([])
const selectedIds = ref([])
const loading = ref(false)
const deleting = ref(false)

// 优先使用全局注入的 axios（复用拦截器），否则回退本地 axios
const { appContext } = getCurrentInstance() || {}
const httpClient = appContext?.config?.globalProperties?.$axios || axios

const fetchEquipments = async () => {
  loading.value = true
  try {
    const response = await httpClient.get('http://127.0.0.1:8000/api/deleting/', {
      headers: {
        Authorization: `Token ${localStorage.getItem('token')}`,
      },
    })
    equipments.value = response.data
  } catch (error) {
    handleError(error)
  } finally {
    loading.value = false
  }
}

const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map((item) => item.id)
}

const handleBulkDelete = async () => {
  if (!selectedIds.value.length) return
  try {
    await ElMessageBox.confirm(
      `确定要删除选中的 ${selectedIds.value.length} 台设备吗？`,
      '警告',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      },
    )

    deleting.value = true
    await httpClient.post(
      'http://127.0.0.1:8000/api/deleting/bulk_delete/',
      { ids: selectedIds.value },
      {
        headers: {
          Authorization: `Token ${localStorage.getItem('token')}`,
        },
      },
    )

    ElMessage.success('删除成功')
    selectedIds.value = []
    fetchEquipments()
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') {
      handleError(error)
    }
  } finally {
    deleting.value = false
  }
}

const handleCancel = () => {
  router.push('/maintable/edit')
}

const handleError = (error) => {
  if (error?.response) {
    const status = error.response.status
    switch (status) {
      case 400:
        ElMessage.error('请求参数错误')
        break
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

onMounted(fetchEquipments)
</script>

<style scoped>
.delete-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.card-header {
  padding: 10px 0;
}

.sub-title {
  color: #606266;
  font-size: 14px;
  margin-top: 8px;
}

.action-buttons {
  margin-top: 20px;
  text-align: center;
}

@media (max-width: 768px) {
  .el-table {
    font-size: 12px;
  }

  .action-buttons {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .el-button {
    width: 100%;
  }
}
</style>
