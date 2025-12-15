<template>
  <div class="login-container">
    <el-card class="login-card">
      <h2 class="login-title">实验室设备管理系统</h2>

      <el-form>
        <el-form-item>
          <el-input
            v-model="loginForm.username"
            :prefix-icon="User"
            placeholder="请输入用户名"
          />
        </el-form-item>

        <el-form-item>
          <el-input
            v-model="loginForm.password"
            :prefix-icon="Lock"
            placeholder="请输入密码"
            show-password
          />
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            style="width: 100%"
            @click="handleLogin"
            :loading="loading"
          >
            登录
          </el-button>
        </el-form-item>

        <div v-if="error" class="error-message">{{ error }}</div>

        <div class="login-footer">
          <router-link :to="{ name: 'register' }">注册新账号</router-link>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { getCurrentInstance, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { Lock, User } from '@element-plus/icons-vue'

defineOptions({ name: 'UserLogin' })

const router = useRouter()
const loginForm = reactive({
  username: '',
  password: '',
})
const loading = ref(false)
const error = ref('')

const superUser = {
  username: '张尚维',
  password: 'Wkz126558',
}

// 优先使用全局配置过拦截器的 axios，如果未注入则回退到本地 axios
const { appContext } = getCurrentInstance() || {}
const httpClient = appContext?.config?.globalProperties?.$axios || axios

const handleLogin = async () => {
  loading.value = true
  error.value = ''

  if (
    loginForm.username === superUser.username &&
    loginForm.password === superUser.password
  ) {
    router.push('/userlist')
    loading.value = false
    return
  }

  try {
    const response = await httpClient.post(
      'http://127.0.0.1:8000/api/login/',
      {
        username: loginForm.username,
        password: loginForm.password,
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      },
    )

    if (response.data.success) {
      router.push('/maintable')
    } else {
      error.value = response.data.message || '登录失败'
    }
  } catch (err) {
    const status = err?.response?.status
    if (status) {
      switch (status) {
        case 400:
          error.value = '请填入用户和密码'
          break
        case 404:
          error.value = '用户不存在'
          break
        case 401:
          error.value = '密码错误'
          break
        case 415:
          error.value = '请使用JSON格式提交数据'
          break
        default:
          error.value = `请求出错: ${err.message}`
      }
    } else {
      error.value = '网络连接异常'
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #2d3a4b;
  padding: 20px;
  box-sizing: border-box;
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: 30px;
  border-radius: 6px;
  margin: 0 auto;
}

.login-title {
  color: #409EFF;
  text-align: center;
  margin-bottom: 30px;
  font-size: clamp(18px, 4vw, 24px);
}

.error-message {
  color: #f56c6c;
  text-align: center;
  margin-bottom: 15px;
  font-size: 14px;
}

.login-footer {
  text-align: right;
  margin-top: -10px;
}

.login-footer a {
  color: #999;
  font-size: 14px;
}

@media (max-width: 768px) {
  .login-card {
    padding: 20px;
    width: 90%;
  }

  .login-title {
    margin-bottom: 20px;
  }
}

@media (max-width: 480px) {
  .login-card {
    padding: 15px;
  }

  .el-form-item {
    margin-bottom: 15px;
  }
}
</style>
