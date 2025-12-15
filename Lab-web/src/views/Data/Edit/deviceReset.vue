<template>
  <div class="app-container">
    <el-form
      ref="editForm"
      :model="form"
      :rules="rules"
      label-position="top"
      class="edit-form"
    >
      <el-row :gutter="20">
        <el-col :xs="24" :sm="12" :md="8">
          <el-form-item label="设备名称" prop="name">
            <el-input
              v-model="form.name"
              :placeholder="originalData.name"
              clearable
            />
          </el-form-item>
        </el-col>

        <el-col :xs="24" :sm="12" :md="8">
          <el-form-item label="型号" prop="model">
            <el-input
              v-model="form.model"
              :placeholder="originalData.model"
              clearable
            />
          </el-form-item>
        </el-col>

        <el-col :xs="24" :sm="12" :md="8">
          <el-form-item label="制造商" prop="manufacturer">
            <el-input
              v-model="form.manufacturer"
              :placeholder="originalData.manufacturer"
              clearable
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row justify="center" class="button-row">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确认修改</el-button>
      </el-row>
    </el-form>
  </div>
</template>

<script setup>
import { getCurrentInstance, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { ElMessage } from 'element-plus'

defineOptions({ name: 'DeviceReset' })

const route = useRoute()
const router = useRouter()
const editForm = ref(null)

const originalData = reactive({
  id: null,
  rfid_tag: '',
  name: '',
  model: '',
  manufacturer: '',
})

const form = reactive({
  id: null,
  rfid_tag: '',
  name: '',
  model: '',
  manufacturer: '',
})

const rules = {
  name: [{ required: true, message: '设备名称不能为空', trigger: 'blur' }],
}

// 复用全局注入 axios（带拦截器），否则回退本地 axios
const { appContext } = getCurrentInstance() || {}
const httpClient = appContext?.config?.globalProperties?.$axios || axios

const hydrateFromRoute = () => {
  if (!route.query?.rowData) return
  try {
    const rowData = JSON.parse(route.query.rowData)
    Object.assign(originalData, rowData)
    Object.assign(form, {
      id: rowData.id,
      rfid_tag: rowData.rfid_tag,
      name: rowData.name,
      model: rowData.model,
      manufacturer: rowData.manufacturer,
    })
  } catch (err) {
    console.error('解析路由参数失败:', err)
  }
}

const handleSubmit = () => {
  if (!editForm.value) return
  editForm.value.validate(async (valid) => {
    if (!valid) return
    try {
      await httpClient.put(
        `http://127.0.0.1:8000/api/devices/${form.id}/`,
        form,
      )
      ElMessage.success('修改成功')
      router.push('/maintable/edit')
    } catch (error) {
      console.error('修改失败:', error)
      ElMessage.error('修改失败')
    }
  })
}

const handleCancel = () => {
  router.push('/maintable/edit')
}

onMounted(hydrateFromRoute)
</script>

<style scoped>
.app-container {
  padding: 20px;
}

.edit-form {
  max-width: 800px;
  margin: 30px auto;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.button-row {
  margin-top: 40px;
  gap: 20px;
}

.el-form-item__label {
  font-weight: bold;
  color: #606266;
}

@media (max-width: 768px) {
  .edit-form {
    margin: 20px;
    padding: 15px;
  }
}
</style>
