<template>
  <div class="add-container">
    <el-card class="form-card">
      <template #header>
        <div class="header clearfix">
          <span class="header-title">添加新设备</span>
          <div class="header-controls">
            <el-tooltip
              :content="polling.active ? '停止检测' : '开始检测'"
              placement="top"
            >
              <el-button
                circle
                size="small"
                :type="polling.active ? 'danger' : 'success'"
                :icon="polling.active ? Close : Refresh"
                @click="togglePolling"
              />
            </el-tooltip>
            <span v-if="polling.active" class="polling-status">
              <el-icon><Loading /></el-icon>
              RFID检测中...
            </span>
          </div>
        </div>
      </template>

      <el-form
        ref="equipmentForm"
        :model="form"
        :rules="rules"
        label-width="120px"
        label-position="top"
      >
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12">
            <el-form-item label="RFID序号" prop="rfid_tag">
              <el-input
                v-model="form.rfid_tag"
                placeholder="等待RFID扫描..."
                :disabled="autoFilled.rfid"
                clearable
                @blur="validateRfid(form.rfid_tag)"
              >
                <template #prefix>
                  <el-icon v-if="polling.active && !form.rfid_tag"><Loading /></el-icon>
                  <el-icon v-else><Platform /></el-icon>
                </template>
                <template #append>
                  <el-button
                    v-if="form.rfid_tag"
                    :icon="Edit"
                    @click="handleEditRfid"
                  />
                </template>
              </el-input>
            </el-form-item>

            <el-form-item label="设备名称" prop="name">
              <el-input
                v-model="form.name"
                placeholder="请输入设备名称"
                clearable
              />
            </el-form-item>
          </el-col>

          <el-col :xs="24" :sm="12">
            <el-form-item label="型号" prop="model">
              <el-input
                v-model="form.model"
                placeholder="请输入设备型号"
                clearable
              />
            </el-form-item>

            <el-form-item label="制造商" prop="manufacturer">
              <el-input
                v-model="form.manufacturer"
                placeholder="请输入制造商名称"
                clearable
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="所属实验室" prop="lab_id">
          <el-select
            v-model="form.lab_id"
            placeholder="请选择实验室"
            style="width: 100%"
            clearable
            filterable
            :loading="loadingLabs"
          >
            <el-option
              v-for="lab in labs"
              :key="lab.id"
              :label="`实验室-${lab.room_number}`"
              :value="lab.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item class="form-actions">
          <el-button @click="handleCancel">取消</el-button>
          <el-button type="primary" @click="submitForm" :loading="submitting">
            确认添加
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { getCurrentInstance, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Close, Edit, Loading, Platform, Refresh } from '@element-plus/icons-vue'

defineOptions({ name: 'DeviceAdd' })

const equipmentForm = ref(null)
const form = reactive({
  rfid_tag: '',
  name: '',
  model: '',
  manufacturer: '',
  lab_id: null,
  status: '',
  purchase_date: '',
  price: '',
  notes: '',
})

const rules = {
  rfid_tag: [{ required: true, message: 'RFID不能为空', trigger: 'blur' }],
  name: [
    { required: true, message: '设备名称不能为空', trigger: 'blur' },
    { max: 50, message: '长度不能超过50个字符', trigger: 'blur' },
  ],
  lab_id: [{ required: true, message: '请选择实验室', trigger: 'change' }],
}

const statusOptions = [
  { value: 1, label: '正常' },
  { value: 2, label: '维修中' },
  { value: 3, label: '已报废' },
]

const labs = ref([])
const polling = reactive({
  active: false,
  retryCount: 0,
  maxRetries: 5,
})
const autoFilled = reactive({
  rfid: false,
  lab: false,
})
const submitting = ref(false)
const loadingLabs = ref(false)
const ws = ref(null)

// 使用全局 axios（复用拦截器），否则回退本地 axios
const { appContext } = getCurrentInstance() || {}
const httpClient = appContext?.config?.globalProperties?.$axios || axios

const fetchLabs = async () => {
  try {
    loadingLabs.value = true
    const response = await httpClient.get('http://172.20.10.3:8000/api/labs/')
    labs.value = response.data.map((lab) => ({
      id: lab.id,
      room_number: lab.room_number,
    }))
  } catch (error) {
    ElMessage.error('获取实验室列表失败')
    console.error('获取实验室列表失败:', error)
  } finally {
    loadingLabs.value = false
  }
}

const togglePolling = () => {
  polling.active = !polling.active
  if (polling.active) {
    if (!ws.value) connectWebSocket()
  } else {
    disconnectWebSocket()
  }
}

const connectWebSocket = () => {
  try {
    if (ws.value) {
      ws.value.close()
      ws.value = null
    }

    ws.value = new WebSocket('ws://172.20.10.3:8000/ws/equipment-scan/')

    ws.value.onopen = () => {
      polling.retryCount = 0
    }

    ws.value.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)

        if (data.type === 'connection_established') return

        if (data.type === 'scan_update') {
          if (data.rfid) {
            form.rfid_tag = data.rfid
            autoFilled.rfid = true
            ElMessage.success('RFID已自动填充')
          }

          if (data.room) {
            const lab = labs.value.find((l) => l.room_number === data.room)
            if (lab) {
              form.lab_id = lab.id
              autoFilled.lab = true
              ElMessage.success('实验室已自动填充')
            }
          }
        }
      } catch (error) {
        console.error('处理WebSocket消息失败:', error)
      }
    }

    ws.value.onerror = (error) => {
      console.error('WebSocket错误:', error)
      ElMessage.error('WebSocket连接错误，请检查网络连接')
      handleReconnection()
    }

    ws.value.onclose = () => {
      ws.value = null
      if (polling.active) {
        handleReconnection()
      }
    }
  } catch (error) {
    console.error('创建WebSocket连接失败:', error)
    ElMessage.error('创建WebSocket连接失败，请检查网络连接')
    handleReconnection()
  }
}

const handleReconnection = () => {
  if (polling.retryCount < polling.maxRetries) {
    polling.retryCount++
    setTimeout(() => {
      if (polling.active) {
        connectWebSocket()
      }
    }, 3000)
  } else {
    polling.active = false
    ElMessage.warning('连接已中断，请手动重试')
  }
}

const disconnectWebSocket = () => {
  if (ws.value) {
    ws.value.close()
    ws.value = null
  }
  polling.active = false
}

const handleEditRfid = () => {
  autoFilled.rfid = false
  nextTickValidate('rfid_tag')
}

const nextTickValidate = (field) => {
  if (!equipmentForm.value) return
  // Element Plus 的 validateField 支持回调
  equipmentForm.value.validateField(field, () => {})
}

const submitForm = async () => {
  if (!equipmentForm.value) return
  const valid = await equipmentForm.value.validate()
  if (!valid) return

  submitting.value = true
  try {
    const formData = {
      rfid_tag: form.rfid_tag,
      name: form.name,
      model: form.model || '',
      manufacturer: form.manufacturer || '',
      lab_id: form.lab_id,
      status: 0,
    }

    const response = await httpClient.post(
      'http://172.20.10.3:8000/api/create/',
      formData,
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000,
      },
    )

    if (response.status === 201) {
      ElMessage.success('设备添加成功')
      resetForm()
    }
  } catch (error) {
    console.error('提交失败:', error)
    if (error.code === 'ECONNREFUSED') {
      ElMessage.error('无法连接到服务器，请检查网络连接')
    } else if (error.response) {
      const errorData = error.response.data
      let errorMessage = '提交失败: '
      if (typeof errorData === 'object') {
        if (errorData.detail) {
          errorMessage += errorData.detail
        } else {
          errorMessage += Object.entries(errorData)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('\n')
        }
      } else {
        errorMessage += errorData || '服务器错误'
      }
      ElMessage.error(errorMessage)
    } else if (error.code === 'ETIMEDOUT') {
      ElMessage.error('请求超时，请检查网络连接')
    } else {
      ElMessage.error('提交失败: 网络错误')
    }
  } finally {
    submitting.value = false
  }
}

const validateRfid = async (value) => {
  if (!value) return
  try {
    const response = await httpClient.get(
      `http://172.20.10.3:8000/api/equipment/?rfid_tag=${value}`,
    )
    if (response.data && response.data.length > 0) {
      ElMessage.warning('该RFID标签已存在，请使用其他RFID标签')
      form.rfid_tag = ''
    }
  } catch (error) {
    console.error('验证RFID失败:', error)
  }
}

const resetForm = () => {
  if (equipmentForm.value) {
    equipmentForm.value.resetFields()
  }
  autoFilled.rfid = false
  autoFilled.lab = false
}

const handleCancel = () => {
  ElMessageBox.confirm('确认放弃当前编辑内容？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    resetForm()
  }).catch(() => {})
}

onMounted(fetchLabs)
onBeforeUnmount(disconnectWebSocket)
</script>

<style scoped>
.add-container {
  max-width: 800px;
  margin: 20px auto;
  padding: 20px;
}

.form-card {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-title {
  font-size: 18px;
  font-weight: 600;
}

.header-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.polling-status {
  color: #409eff;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.form-actions {
  margin-top: 30px;
  text-align: right;
}
</style>
