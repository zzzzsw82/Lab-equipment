<template>
  <div class="app-container">
    <el-row :gutter="20" class="toolbar">
      <el-col :span="8">
        <el-input
          v-model="searchQuery"
          placeholder="输入RFID/名称/型号搜索"
          clearable
          @clear="resetPage"
          @keyup.enter="resetPage"
        >
          <template #append>
            <el-button :icon="Search" @click="resetPage" />
          </template>
        </el-input>
      </el-col>
      <el-col :span="8">
        <el-select
          v-model="batchInventoryOption"
          placeholder="一键盘点"
          clearable
          filterable
          @change="resetPage"
        >
          <el-option
            v-for="option in inventoryOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-col>
    </el-row>

    <el-table
      :data="paginatedDeviceList"
      stripe
      style="width: 100%"
      v-loading="loading"
    >
      <el-table-column prop="rfid_tag" label="RFID序号" width="180" />
      <el-table-column prop="name" label="设备名称" />
      <el-table-column prop="model" label="型号" />
      <el-table-column label="所在的实验室" width="180">
        <template #default="{ row }">
          {{ row.lab ? `实验室${row.lab.room_number}` : '未分配' }}
        </template>
      </el-table-column>
      <el-table-column prop="manufacturer" label="制造商" />
    </el-table>

    <el-pagination
      class="pagination"
      :current-page="currentPage"
      :page-size="pageSize"
      :page-sizes="[10, 20, 50, 100]"
      :total="filteredDeviceList.length"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script setup>
import { computed, getCurrentInstance, onMounted, reactive, ref, watch } from 'vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'

defineOptions({ name: 'DeviceList' })

const searchQuery = ref('')
const batchInventoryOption = ref(null)
const deviceList = ref([])
const loading = ref(true)
const inventoryOptions = ref([])
const currentPage = ref(1)
const pageSize = ref(10)

// 复用全局注入 axios（带拦截器），否则回退本地 axios
const { appContext } = getCurrentInstance() || {}
const httpClient = appContext?.config?.globalProperties?.$axios || axios

const generateLabOptions = () => {
  const labMap = new Map()
  deviceList.value.forEach((item) => {
    if (item.lab) {
      labMap.set(item.lab.id, {
        value: item.lab.id,
        label: `实验室${item.lab.room_number}`,
      })
    }
  })
  const options = [...labMap.values(), { value: 'unassigned', label: '未分配' }]
  options.sort((a, b) => {
    if (a.value === 'unassigned') return 1
    if (b.value === 'unassigned') return -1
    return a.label.localeCompare(b.label)
  })
  inventoryOptions.value = options
}

const filteredDeviceList = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  return deviceList.value.filter((item) => {
    const textMatch =
      !query ||
      item.rfid_tag?.toLowerCase().includes(query) ||
      item.name?.toLowerCase().includes(query) ||
      item.model?.toLowerCase().includes(query) ||
      item.manufacturer?.toLowerCase().includes(query)

    let labMatch = true
    const selectedLab = batchInventoryOption.value
    if (selectedLab) {
      if (selectedLab === 'unassigned') {
        labMatch = !item.lab
      } else {
        labMatch = item.lab && item.lab.id === selectedLab
      }
    }
    return textMatch && labMatch
  })
})

const paginatedDeviceList = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  const total = filteredDeviceList.value.length
  if (start >= total && total > 0) {
    currentPage.value = 1
    return filteredDeviceList.value.slice(0, pageSize.value)
  }
  return filteredDeviceList.value.slice(start, end)
})

const fetchDevices = async () => {
  loading.value = true
  try {
    const response = await httpClient.get('http://127.0.0.1:8000/api/devices/')
    const data = Array.isArray(response.data)
      ? response.data
      : response.data.results || [response.data]
    deviceList.value = data
    generateLabOptions()
  } catch (error) {
    console.error('获取设备失败:', error)
    ElMessage.error('设备加载失败')
  } finally {
    loading.value = false
  }
}

const resetPage = () => {
  currentPage.value = 1
}

const handleSizeChange = (val) => {
  pageSize.value = val
  resetPage()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
}

onMounted(fetchDevices)

watch(batchInventoryOption, resetPage)
watch(searchQuery, resetPage)
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.toolbar {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>
