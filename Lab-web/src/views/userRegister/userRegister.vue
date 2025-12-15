<template>
  <div class="register-container">
    <el-card class="register-card">
      <h2 class="register-title">用户注册</h2>

      <el-form
        ref="registerFormRef"
        :model="registerForm"
        :rules="registerRules"
        label-position="top"
      >
        <el-form-item prop="username" label="用户名">
          <el-input
            v-model="registerForm.username"
            :prefix-icon="User"
            placeholder="请输入用户名"
          />
        </el-form-item>

        <el-form-item prop="password" label="密码">
          <el-input
            v-model="registerForm.password"
            :prefix-icon="Lock"
            placeholder="请输入密码（至少6位）"
            show-password
          />
        </el-form-item>

        <el-form-item prop="confirm_password" label="确认密码">
          <el-input
            v-model="registerForm.confirm_password"
            :prefix-icon="Lock"
            placeholder="请确认密码"
            show-password
          />
        </el-form-item>

        <el-form-item prop="email" label="邮箱" v-if="showEmailField">
          <el-input
            v-model="registerForm.email"
            :prefix-icon="Message"
            placeholder="请输入邮箱"
          />
        </el-form-item>

        <el-button
          type="primary"
          style="width: 100%"
          @click="handleRegister"
          :loading="loading"
        >
          立即注册
        </el-button>

        <div class="login-link">
          <router-link to="/login">已有账号？立即登录</router-link>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { getCurrentInstance, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { Lock, Message, User } from '@element-plus/icons-vue'

defineOptions({ name: 'UserRegister' })

const router = useRouter()
const registerFormRef = ref(null)
const loading = ref(false)
const showEmailField = ref(true)
const registerForm = reactive({
  username: '',
  password: '',
  confirm_password: '',
  email: '',
})

const validateConfirmPass = (rule, value, callback) => {
  if (value !== registerForm.password) {
    callback(new Error('两次输入密码不一致'))
  } else {
    callback()
  }
}

const registerRules = {
  username: [
    { required: true, message: '用户名不能为空', trigger: 'blur' },
    { min: 2, message: '用户名至少2位', trigger: 'blur' },
    { max: 20, message: '用户名最多20位', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '密码不能为空', trigger: 'blur' },
    { min: 6, message: '密码长度至少6位', trigger: 'blur' },
    { max: 20, message: '密码长度最多20位', trigger: 'blur' },
  ],
  confirm_password: [
    { required: true, message: '请确认密码', trigger: 'blur' },
    { validator: validateConfirmPass, trigger: 'blur' },
  ],
  email: [
    { required: true, message: '邮箱不能为空', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] },
  ],
}

const { appContext } = getCurrentInstance() || {}
const httpClient = appContext?.config?.globalProperties?.$axios || axios

const handleRegister = async () => {
  if (!registerFormRef.value) return
  const valid = await registerFormRef.value.validate()
  if (!valid) return

  loading.value = true
  try {
    await httpClient.post(
      'http://127.0.0.1:8000/api/register/',
      {
        username: registerForm.username,
        password: registerForm.password,
        confirm_password: registerForm.confirm_password,
        email: registerForm.email,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      },
    )

    ElMessage.success('注册成功，2秒后跳转到登录页面...')
    setTimeout(() => {
      router.push('/login')
    }, 2000)
  } catch (error) {
    if (error.response) {
      const { data, status } = error.response
      if (status === 400) {
        if (data?.username) {
          registerFormRef.value?.validateField('username')
          ElMessage.error(`用户名错误：${data.username[0]}`)
        }
        if (data?.email) {
          registerFormRef.value?.validateField('email')
          ElMessage.error(`邮箱错误：${data.email[0]}`)
        }
        if (data?.password) {
          ElMessage.error(`密码错误：${data.password[0]}`)
        }
        if (data?.confirm_password) {
          ElMessage.error(`确认密码错误：${data.confirm_password[0]}`)
        }
      } else {
        ElMessage.error(`注册失败：${data?.detail || '未知错误'}`)
      }
    } else if (error.request) {
      ElMessage.error('网络错误，请检查连接')
    } else {
      ElMessage.error(`请求错误：${error.message}`)
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 20px;
  box-sizing: border-box;
}

.register-card {
  width: 100%;
  max-width: 450px;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.register-title {
  text-align: center;
  margin-bottom: 24px;
  color: #303133;
}

.login-link {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
}

.login-link a {
  color: #409eff;
  text-decoration: none;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>
