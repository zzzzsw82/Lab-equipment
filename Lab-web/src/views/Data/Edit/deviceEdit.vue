<template>
  <div class="app-container">
    <el-row :gutter="20" class="toolbar">
      <el-col :span="24" class="button-group">
        <el-button
          type="primary"
          :icon="CirclePlus"
          @click="goToAdding"
          class="action-button"
        >
          添加设备
        </el-button>
        <el-button
          type="danger"
          :icon="Delete"
          @click="goToDeleting"
          class="action-button"
        >
          删除设备
        </el-button>
      </el-col>
    </el-row>

    <el-table :data="deviceList" stripe style="width: 100%" v-loading="loading">
      <el-table-column prop="rfid_tag" label="RFID序号" width="180" />
      <el-table-column prop="name" label="设备名称" />
      <el-table-column prop="model" label="型号" />
      <el-table-column prop="equipment" label="所在的实验室" width="180" />
      <el-table-column prop="manufacturer" label="制造商" />
      <el-table-column label="操作" width="120">
        <template #default="{ row }">
          <el-button size="small" @click="handleEdit(row)" class="edit-button">
            编辑
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { getCurrentInstance, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { CirclePlus, Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

defineOptions({ name: 'DeviceEdit' })

const router = useRouter()
const loading = ref(true)
const deviceList = ref([])

// 使用全局注入的 axios（有拦截器则复用），否则回退本地 axios
const { appContext } = getCurrentInstance() || {}
const httpClient = appContext?.config?.globalProperties?.$axios || axios

const formatDeviceData = (item) => ({
  ...item,
  model: item.model || '-',
  manufacturer: item.manufacturer || '-',
  equipment: item.lab ? `实验室#${item.lab.room_number || item.lab.id}` : '未分配',
  lab_id: item.lab?.id,
})

const fetchDevices = async () => {
  loading.value = true
  try {
    const response = await httpClient.get('http://127.0.0.1:8000/api/devices/')
    const data = Array.isArray(response.data) ? response.data : [response.data]
    deviceList.value = data.map(formatDeviceData)
  } catch (error) {
    console.error('获取设备失败:', error)
    ElMessage.error('设备加载失败')
  } finally {
    loading.value = false
  }
}

const handleEdit = (device) => {
  router.push({
    path: '/maintable/resetting',
    query: { rowData: JSON.stringify(device) },
  })
}

const goToAdding = () => {
  router.push('/maintable/adding')
}

const goToDeleting = () => {
  router.push('/maintable/deleting')
}

onMounted(fetchDevices)
</script>

<style scoped>
.app-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.toolbar {
  margin-bottom: 20px;
}

.button-group {
  display: flex;
  gap: 15px;
  padding: 10px 0;
}

.action-button {
  padding: 12px 20px;
  font-size: 14px;
}

.edit-button {
  padding: 7px 15px;
}

.el-table {
  margin-top: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}
</style>
