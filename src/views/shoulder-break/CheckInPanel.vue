<template>
  <section class="check-ins" aria-label="肩颈放松打卡">
    <div class="status" aria-live="polite">
      <strong v-if="readFailed">打卡记录读取失败</strong>
      <template v-else>
        <strong>今日已打卡 {{ counts.get(today) ?? 0 }} 次</strong>
        <span>{{ records.length ? '上次打卡 ' + formatTime(records[0]) : '暂无打卡记录' }}</span>
      </template>
    </div>
    <div>
      <el-button v-if="readFailed" @click="reload">重新读取</el-button>
      <template v-else>
        <el-button :icon="DataAnalysis" @click="openStats">打卡统计</el-button>
        <el-button type="primary" :icon="Check" :disabled="cooldown" @click="checkIn">
          {{ cooldown ? "已打卡" : "完成打卡" }}
        </el-button>
      </template>
    </div>

    <el-dialog v-model="visible" title="打卡统计" width="min(500px, 92vw)" append-to-body>
      <div class="totals">
        <el-statistic title="近 7 天次数" :value="weekTotal" />
        <el-statistic title="累计天数" :value="counts.size" />
        <el-statistic title="累计次数" :value="records.length" />
      </div>
      <div class="chart" aria-label="近七天打卡次数">
        <div v-for="day in week" :key="day.date">
          <b>{{ day.count }}</b>
          <div class="bar" :style="{ height: day.count / peak * 72 + 'px' }"></div>
          <span>{{ day.date === today ? "今天" : day.date.slice(5) }}</span>
        </div>
      </div>
      <h3>打卡明细</h3>
      <el-table :data="pageRecords" empty-text="暂无打卡记录" size="small" max-height="210">
        <el-table-column label="打卡日期">
          <template #default="{ row }">{{ row.date }}</template>
        </el-table-column>
        <el-table-column label="打卡时间" align="right">
          <template #default="{ row }">{{ row.time }}</template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-model:current-page="page"
        hide-on-single-page
        layout="prev, pager, next"
        :page-size="pageSize"
        :total="records.length"
        :pager-count="5"
        size="small"
      />
      <p>记录仅保存在当前应用的本地存储中。</p>
    </el-dialog>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { Check, DataAnalysis } from "@element-plus/icons-vue";
import { useNow, useTimeoutFn } from "@vueuse/core";
import dayjs from "dayjs";
import { ElMessage } from "element-plus";

const storageKey = "pp-manager:shoulder-break:check-ins";
const records = ref<number[]>([]);
const readFailed = ref(false);
const visible = ref(false);
const page = ref(1);
const pageSize = 10;
const now = useNow({ interval: 1000 });
const today = computed(() => dayjs(now.value).format("YYYY-MM-DD"));
const { isPending: cooldown, start: startCooldown } = useTimeoutFn(
  () => {}, 2000, { immediate: false }
);

function reload() {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(data) || !data.every(t => Number.isSafeInteger(t) && dayjs(t).isValid())) {
      throw new Error("打卡记录格式异常");
    }
    records.value = data;
    readFailed.value = false;
    return true;
  } catch {
    // 保留原始数据，避免下一次打卡覆盖无法读取的历史记录。
    readFailed.value = true;
    return false;
  }
}

function checkIn() {
  if (cooldown.value || !reload()) return;
  const next = [Date.now(), ...records.value];
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    ElMessage.error("打卡未保存，请检查本地存储空间后重试");
    return;
  }
  records.value = next;
  startCooldown();
  ElMessage.success("打卡成功");
}

function openStats() {
  if (!reload()) return;
  page.value = 1;
  visible.value = true;
}

function formatTime(timestamp: number) {
  return dayjs(timestamp).format("YYYY-MM-DD HH:mm:ss");
}

const counts = computed(() => {
  const days = new Map<string, number>();
  for (const timestamp of records.value) {
    const date = dayjs(timestamp).format("YYYY-MM-DD");
    days.set(date, (days.get(date) ?? 0) + 1);
  }
  return days;
});

const week = computed(() => Array.from({ length: 7 }, (_, index) => {
  const date = dayjs(today.value).subtract(6 - index, "day").format("YYYY-MM-DD");
  return { date, count: counts.value.get(date) ?? 0 };
}));
const weekTotal = computed(() => week.value.reduce((sum, day) => sum + day.count, 0));
const peak = computed(() => Math.max(1, ...week.value.map(day => day.count)));
const pageRecords = computed(() => {
  const start = (page.value - 1) * pageSize;
  return records.value.slice(start, start + pageSize).map(timestamp => {
    const [date, time] = formatTime(timestamp).split(" ");
    return { date, time };
  });
});

reload();
</script>

<style scoped>
.check-ins, .totals, .chart {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.check-ins {
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px 16px;
  margin-bottom: 14px;
  border: 1px solid var(--el-color-primary-light-7);
  background: var(--el-color-primary-light-9);
  border-radius: 10px;
}
.status {
  display: grid;
}
.status strong {
  font-size: 16px;
}
.status span, .chart span, p {
  color: var(--el-text-color-regular);
  font-size: 13px;
}
.totals, .chart {
  text-align: center;
}
.totals > *, .chart > div {
  flex: 1;
}
.chart {
  align-items: end;
  margin: 20px 0;
  font-variant-numeric: tabular-nums;
}
.bar {
  width: 38%;
  min-height: 2px;
  margin: 5px auto;
  border-radius: 4px 4px 0 0;
  background: var(--el-color-primary-light-5);
}
.chart > div:last-child .bar {
  background: var(--el-color-primary);
}
.el-pagination {
  justify-content: center;
  margin-top: 10px;
}
p {
  margin: 14px 0 0;
}
</style>
