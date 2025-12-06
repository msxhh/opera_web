<template>
    <div class="main-contain" style="width: 1020px;">
        <!-- 搜索筛选 -->
        <div class="page-title">
            <span>我的收藏</span>
        </div><!--{{ needInfo.title }}-->
        <el-table v-loading="loading" :data="listData" border element-loading-text="拼命加载中">
            <el-table-column align="center" label="收藏时间" width="180">
                <template #default="scope">
                    <div>{{ timestampToDayHM(scope.row.createdAt) }}</div>
                </template>
            </el-table-column>
            <el-table-column align="center" prop="calories" label="类型" width="150">
                <template #default="scope"><!--'DISPLAY','COURSE','ACTIVITY','NOTE'-->
                    <el-tag type="primary" v-if="scope.row.targetType=='DISPLAY'">京剧展示</el-tag>
                    <el-tag type="success" v-if="scope.row.targetType=='COURSE'">教学资源</el-tag>
                    <el-tag type="warning" v-if="scope.row.targetType=='ACTIVITY'">活动</el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="foodName" align="center" label="标题" show-overflow-tooltip>
                <template #default="scope">
                    <strong v-if="scope.row.targetType=='DISPLAY'">{{ scope.row.displayInfo.title }}</strong>
                    <strong v-if="scope.row.targetType=='COURSE'">{{ scope.row.course.title }}</strong>
                    <strong v-if="scope.row.targetType=='ACTIVITY'">{{ scope.row.publicizeActivity.title }}</strong>
                </template>
            </el-table-column>
            <el-table-column align="center" label="操作" width="180">
                <template #default="scope">
                    <el-button type="danger" icon="Delete"
                        @click="onDelete(scope.row.id)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <!-- 分页组件 -->
        <el-pagination background layout="prev, pager, next" v-model:page-size="queryForm.pageSize"
            v-model:current-page="queryForm.pageNo" :total="total" @current-change="getInfo" />

        <el-dialog title="添加记录" v-model="editFormVisible" width="40%">
            
        </el-dialog>
    </div>
</template>
<script setup lang="ts">
import { ref, reactive, nextTick, toRef } from "vue";
import baseService from "@/service/baseService";
import { ElMessage, ElMessageBox } from "element-plus";
import { timestampToDayHM, timestampToHM, timestampToDate, formatAmount } from "@/utils/utils"
import { fileUploader } from '@/utils/upload.js'
import { useRouter, useRoute } from 'vue-router'

// 查询参数
const queryForm = reactive({
    deptName: "",
    pageNo: 1,
    pageSize: 10
});
const router = useRouter();
const route = useRoute();
// 列表内容数量
const total = ref(0);
// 列表是否加载
const loading = ref(true);
// 列表返回值
const listData = ref<any[]>([]);

// 表单实例
const formRef = ref();
// 是否打开弹出框
const open = ref(false);
const payVisible = ref(false);
const detailVisible = ref(false);
const editFormVisible = ref(false);
const orderInfo = ref();

// 表单验证
const rules = ref({
    deptName: [{ required: true, message: "规则名称不能为空", trigger: "blur" }],
});

// 订单表单数据
let editForm = toRef(
    reactive({
        foodName: '',
        calories: '',
        remark: ''
    })
)

/**
* 表单重置
*/
function reset() {
    editForm.value = {
        foodName: '',
        calories: '',
        remark: ''
    };
    nextTick(() => {
        formRef.value?.resetFields();
    });
}

function onShowPay(data: any) {
    console.log('EEEE', data)
    orderInfo.value = data
    payVisible.value = true
}

//删除
function onDelete(id: number) {
    ElMessageBox.confirm("确认要删除该收藏吗？", "提示").then(() => {
      baseService.get(`/api/fav/delete/${id}`).then((res) => {
        if (res.code === 200) {
          ElMessage.success(res.msg);
          getInfo();
        } else {
          ElMessage.error(res.msg);
        }
      });
    });
}

function closeDialog() {
    payVisible.value = false
}

function closeCommDialog() {
    editFormVisible.value = false
}

function handleAdd() {
    reset()
    editFormVisible.value = true
}

//获取记录列表
const getInfo = () => {
    baseService.post(`/api/fav/list`, queryForm).then((res) => {
        console.log('获取订单列表：', res)
        listData.value = res.data.records;
        total.value = res.data.totalrecord;
        loading.value = false;
    }).catch(() => {
        loading.value = false;
    });
}

const onPublishComment = () => {
    console.log('EEEEEEEEEE')
    baseService.post(`/api/record/diet/save`, editForm.value).then((res) => {
        loading.value = false;
        ElMessage.success('记录成功');
        editFormVisible.value = false
        detailVisible.value = false
        getInfo()
    }).catch(() => {
        loading.value = false;
    });
}

getInfo();
</script>

<style scoped>
.page-title {
    font-size: 16px;
    font-weight: bold;
    color: #2a5caa;
    padding-left: 5px;
    border-left: 3px solid #2a5caa;
    margin: 15px 0;
    height: 30px;
    line-height: 30px;
}

.main-contain .el-button {
    margin-left: 2px;
}

.dtitle {
    font-size: 16px;
    margin: 10px 0;
    color: #666;
}

.introduction {
    margin: 15px 0;
}

.price {
    color: #d77f57;
}

.show-btn {
    text-align: center;
    margin-top: 100px;
    clear: both;
}

.qr-code,
.pay-btn {
    text-align: center;
}

.qr-code {
    margin: 12px 0;
}

.order-item {
    line-height: 36px;
    border-bottom: 1px solid #ebeef5;
    padding-top: 10px;
}

.main-contain .order-item .el-button {
    margin-left: 15px;
    vertical-align: top;
}

.green-button {
    background-color: #00aeec !important;
    border: 1px solid #00aeec;
    color: #fff !important;
    margin: 0 2px;
}

.green-button:HOVER {
    background-color: #29d !important;
    border: 1px solid #29d;
}

.orange-button {
    margin: 0 2px;
    background-color: #e2a388 !important;
    border: 1px solid #ccc;
    color: #fff !important;
}

.orange-button:HOVER {
    background-color: #e2a388 !important;
    border: 1px solid #fff;
}

.pra-info p {
    margin: 0;
}

.product-items {
    padding: 10px 0;
}

.product-items li {
    border-bottom: 1px solid #ccc;
    margin-bottom: 5px;
}

.product-items .pite {
    clear: both;
    height: 125px;
}

.product-items .pimg {
    float: left;
    width: 140px;
    overflow: hidden;
}

.product-items .pimg img {
    width: 100%;
    height: 120px;
}

.product-items .pdesc {
    float: left;
    padding: 4px 10px;
}

.product-items .pdesc p {
    margin: 0;
    padding: 2px 0;
}

.product-items .pdesc .subtitle {
    font-size: 12px;
}

.price {
    color: #F56C6C;
}
</style>