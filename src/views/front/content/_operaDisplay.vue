<template>
    <div class="article-list-container">
      <!-- 京剧展示列表 -->
      <el-tabs
        v-model="activeName"
        type="card"
        class="demo-tabs"
        @tab-click="handleClick"
      >
        <el-tab-pane label="历史与发展" name="first">历史与发展</el-tab-pane>
        <el-tab-pane label="艺术特色" name="second">艺术特色</el-tab-pane>
        <el-tab-pane label="经典剧目" name="third">经典剧目</el-tab-pane>
        <el-tab-pane label="传承与保护" name="fourth">传承与保护</el-tab-pane>
      </el-tabs>

      <el-card class="article-list-card">
        <h1 class="list-title">京剧展示</h1>
        <div class="article-list">
          <div
            v-for="article in articles"
            :key="article.id"
            class="article-item"
            @click="toDetailPage(article.id)"
          >
            <!-- 缩略图 -->
            <el-image
              :src="article.mainPic"
              class="article-thumbnail"
              fit="cover"
            ></el-image>
  
            <!-- 标题和发布时间 -->
            <div class="article-info">
              <div class="article-title">
                {{ article.title }}
              </div>
              <div class="atl-tag">
                <el-tag type="primary">{{article.tags}}</el-tag>
              </div>
              <div class="article-meta">
                <span class="publish-date">发布时间： {{ timestampToDayHM(article.updatedAt) }}</span>
              </div>
              <div class="atl-like">
                <span>{{article.likes}} 赞</span>
                <span>{{article.favs}} 收藏</span>
              </div>
            </div>
          </div>
          <!-- 分页组件 -->
          <el-pagination background layout="prev, pager, next" v-model:page-size="queryForm.pageSize" v-model:current-page="queryForm.pageNo" :total="total" @current-change="getInfo" />
        </div>
      </el-card>
    </div>
  </template>
  
<script setup lang="ts">
  import { ref, reactive, nextTick, toRef } from "vue";
  import baseService from "@/service/baseService";
  import { ElMessage, ElMessageBox } from "element-plus";
  import { timestampToDayHM, timestampToHM, timestampToDate, formatAmount } from "@/utils/utils"
  import { fileUploader } from '@/utils/upload.js'
  import { useRouter, useRoute } from 'vue-router';
  import type { TabsPaneContext } from 'element-plus'

  const activeName = ref('first')

  const router = useRouter();
  const route = useRoute();
  // 查询参数
  const queryForm = reactive({
    deptName: "",
    pageNo: 1,
    tag: 'FOOD',
    pageSize: 10
  });
  // 列表内容数量
  const total = ref(0);
  // 列表是否加载
  const loading = ref(true);

  // 资讯数据
  const articles = ref<any>([]);

  // 表单实例
  const formRef = ref();
  // 是否打开弹出框
  const open = ref(false);
  const openDetail = ref(false);

  const handleClick = (tab: TabsPaneContext, event: Event) => {
    console.log(tab, event)
    console.log('加载不同的数据')
  }

  // 跳转到资讯详情页面
  const toDetailPage = (pid: number)=>{
    router.push("/travel/detail?nid="+pid);
  }

  // 表单验证
  const rules = ref({
    deptName: [{ required: true, message: "规则名称不能为空", trigger: "blur" }],
  });

  const getInfo = () => {
    const cid = route.query.cid
    console.log('从路由获取参数：', route.query)
    let req = {category: cid}
    baseService.post(`/api/opera/display/list`, queryForm).then((res) => {
      console.log('获取列表：',res)
      articles.value = res.data.records;
      total.value = res.data.totalrecord;
      loading.value = false;
    }).catch(() => {
        loading.value = false;
    });
  }

  getInfo()

</script>
  
  <style scoped>
  .article-list-container {
    max-width: 920px;
    margin: 0 auto;
    padding: 20px;
  }
  
  .article-list-card {
    color: #555;
    margin-bottom: 20px;
  }
  
  .list-title {
    font-size: 24px;
    font-weight: normal;
    margin: 0 0 20px 0;
    text-align: center;
    color: #0f95b0;
  }
  
  .article-list {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  
  .article-item {
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 10px;
    border-bottom: 1px solid #eee;
    cursor: pointer;
    transition: background-color 0.3s ease;
  }
  
  .article-item:hover {
    background-color: #f5f5f5;
  }

  .article-item:hover .article-title{
    color: #c35556;
  }
  
  .article-thumbnail {
    width: 140px;
    height: 100px;
    border-radius: 4px;
  }
  
  .article-info {
    flex: 1;
  }
  
  .article-title {
    font-size: 18px;
    margin: 0 0 10px 0;
    color: #666;
    font-weight: normal;
  }
  
  .article-meta {
    font-size: 14px;
    color: #666;
  }
  
  .publish-date {
    font-style: italic;
  }
  .atl-tag, .atl-like{
    margin: 5px 0;
  }
  .atl-like{
    font-size: 13px;
  }
  .atl-like span{
    padding: 0 10px;
  }
  .vip{
    color: #e2a388;
  }
  </style>