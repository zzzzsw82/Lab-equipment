<template>
  <div class="container">
    <h2 class="page-title">实验室设备列表</h2>

    <el-card
      v-for="equipment in equipmentList"
      :key="equipment.id"
      class="equipment-card"
      shadow="hover"
    >
      <div class="card-content">
        <el-checkbox
          v-model="equipment.checked"
          @change="handleCheckboxChange(equipment)"
          class="checkbox"
        />

        <div class="info">
          <p><span class="label">实验室：</span>{{ equipment.lab }}</p>
          <p><span class="label">RFID：</span>{{ equipment.rfid_tag }}</p>
          <p><span class="label">名称：</span>{{ equipment.name }}</p>
          <p><span class="label">型号：</span>{{ equipment.model }}</p>
          <p><span class="label">制造商：</span>{{ equipment.manufacturer }}</p>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

defineOptions({ name: 'PathTracking' })

const router = useRouter()

const equipmentList = ref([
  {
    id: 1,
    lab: '304',
    rfid_tag: 'RFID-001',
    name: '光谱分析仪',
    model: 'SP-2000',
    manufacturer: 'Agilent',
    checked: false,
  },
  {
    id: 2,
    lab: '306',
    rfid_tag: 'RFID-002',
    name: '电子显微镜',
    model: 'EM-3000',
    manufacturer: 'Hitachi',
    checked: false,
  },
  {
    id: 3,
    lab: '304',
    rfid_tag: 'RFID-003',
    name: '离心机',
    model: 'CR-22',
    manufacturer: 'Thermo Fisher',
    checked: false,
  },
  {
    id: 4,
    lab: '306',
    rfid_tag: 'RFID-004',
    name: 'PCR仪',
    model: 'T100',
    manufacturer: 'Bio-Rad',
    checked: false,
  },
])

const handleCheckboxChange = (equipment) => {
  if (equipment.checked) {
    // 保持原有行为，提示后续跳转；如需真正跳转，可取消注释 router.push
    ElMessage.info(`即将跳转到设备 ${equipment.name} 的转移路径页面，设备ID: ${equipment.id}`)
    // router.push({ path: '/transfer-path', query: { equipmentId: equipment.id } })
  }
}
</script>

<style scoped>
.container {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.page-title {
  margin-bottom: 20px;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.equipment-card {
  margin-bottom: 15px;
  transition: all 0.3s;
}

.equipment-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-content {
  display: flex;
  align-items: center;
  padding: 15px;
}

.checkbox {
  margin-right: 30px;
  transform: scale(1.2);
}

.info {
  flex: 1;
}

.info p {
  margin: 8px 0;
  font-size: 14px;
  line-height: 1.6;
}

.label {
  display: inline-block;
  width: 80px;
  color: #666;
  font-weight: bold;
}
</style>
