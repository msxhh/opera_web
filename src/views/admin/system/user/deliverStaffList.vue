<template>
  <div>
    <el-form :inline="true" :model="queryForm" class="demo-form-inline">
      <el-form-item label="配送员信息管理">
        <el-input v-model="queryForm.kw" placeholder="手机号" clearable />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery">查询</el-button>
        <el-button type="primary" plain @click="handleAdd">新增</el-button>
      </el-form-item>
    </el-form>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="姓名" align="center" prop="realName">
        <template #default="scope">
            <div>{{scope.row.realName}}</div>
        </template>
      </el-table-column>
      <el-table-column label="性别" align="center" prop="gender"/>
      <!-- <el-table-column label="所在地区" align="center" prop="location" /> -->
      <el-table-column label="手机号" align="center" prop="mobile" />
      <el-table-column label="上次登录时间" align="center" prop="lastLogin">
        <template #default="scope">
          <div>{{timestampToDayHM(scope.row.lastLogin)}}</div>
        </template>
      </el-table-column>
      <el-table-column label="状态" align="center" prop="status">
        <template #default="scope">
          <el-tag type="success" v-if="scope.row.status==1">在职</el-tag>
          <el-tag type="info" v-if="scope.row.status==-1">已离职</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row.adminId)" v-if="scope.row.status==1">修改</el-button>
          <el-button link type="danger" icon="Close" @click="handleDelete(scope.row.adminId, -1)" v-if="scope.row.status==1">离职注销</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination background layout="prev, pager, next" v-model:page-size="queryForm.pageSize" v-model:current-page="queryForm.pageNo" :total="total" @current-change="getList" />

    <!-- 添加或修改对话框 -->
    <el-dialog v-model="open" :title="title" width="500px" append-to-body>
      <el-form ref="formRef" :model="editForm" :rules="rules" label-width="100px">
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="editForm.realName" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="手机号" prop="mobile">
          <el-input v-model="editForm.mobile" placeholder="请输入部门名称" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="editForm.gender">
            <el-radio value="男">男</el-radio>
            <el-radio value="女">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="登录密码" prop="pwd">
          <el-input v-model="editForm.pwd" placeholder="" type="password"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="open = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, nextTick, toRef } from "vue";
import baseService from "@/service/baseService";
import { ElMessage, ElMessageBox } from "element-plus";
import { useRouter, useRoute } from 'vue-router';
import { timestampToDayHM, timestampToHM, formatAmount } from "@/utils/utils"

// 查询参数
const queryForm = reactive({
  kw: "",
  role: 2,
  pageNo: 1,
  pageSize: 10
});
// 列表内容数量
const total = ref(0);
// 列表是否加载
const loading = ref(true);
const route = useRoute();
// 列表返回值
const list = ref<any[]>([]);

// 表单实例
const formRef = ref();
// 是否打开弹出框
const open = ref(false);
// 弹出框标题
const title = ref("");
// 提交表单数据
let editForm = toRef(
  reactive({
    adminId: "",
    mobile: "",
    role: 2,
    gender: "",
    realName: "",
    pwd: "",
    status: 1
  })
);
// 表单验证
const rules = ref({
  mobile: [{ required: true, message: "请输入", trigger: "blur" }],
  realName: [{ required: true, message: "请输入", trigger: "blur" }],
  pwd: [{ required: true, message: "请输入", trigger: "blur" }],
});

/**
 * 查询列表
 */
const getList = () => {
  const role = route.query.role
  console.log('从路由获取参数：', route.query)
  loading.value = true;
  baseService
    .post("/admin/user/manager/list", queryForm)
    .then((res) => {
      loading.value = false;
      if (res.code === 200) {
        list.value = res.data.records;
        total.value = res.data.totalrecord;
      } else {
        list.value = [];
      }
    }).catch(() => {
      loading.value = false;
    });
};

/**
 * 搜索按钮操作
 */
function handleQuery() {
  queryForm.pageNo = 1;
  getList();
}

/**
 * 表单重置
 */
function reset() {
  editForm.value = {
    adminId: "",
    mobile: "",
    role: 2,
    gender: "男",
    realName: "",
    pwd: "",
    status: 1
  };

  nextTick(() => {
    formRef.value?.resetFields();
  });
}

/**
 * 新增按钮操作
 */
function handleAdd() {
  reset()
  open.value = true;
  title.value = "添加";
}

/**
   * 修改按钮操作
   * @param id 主键
   */
   function handleUpdate(id: string) {
    open.value = true;
    title.value = "修改";
    reset();
    baseService.get(`/admin/user/manager/detail/${id}`).then((res) => {
      if (res.code === 200) {
        editForm.value = res.data;
      }
    });
  }

/**
 * 提交按钮
 */
function submitForm() {
  formRef.value.validate((valid: boolean) => {
    if (!valid) return;
    baseService.post(`/admin/user/manager/save`, editForm.value).then((res) => {
      if (res.code === 200) {
        open.value = false;
        getList()
      }else {
        ElMessage.error(res.msg);
      }
    });
  });
}

/**
 * 删除按钮操作
 * @param id 主键
 */
function handleDelete(id: any, status: number) {
  let msg = "确定要注销该员工吗?";
  let req = {
    userId: id,
    status: status
  }
  ElMessageBox.confirm(msg, "提示").then(() => {
    baseService.post(`/admin/user/update2`, req).then((res) => {
      if (res.code === 200) {
        ElMessage.success(res.msg);
        getList();
      } else {
        ElMessage.error(res.msg);
      }
    });
  });
}

getList();
</script>

<style scoped></style>
