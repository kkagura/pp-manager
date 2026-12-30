<template>
  <PageContainer>
    <PageHeader title="肩颈放松">
      <template #actions>
        <el-tag round effect="plain">5 个动作 · 约 3–5 分钟</el-tag>
      </template>
    </PageHeader>
    <PageContent>
      <main class="guide">
        <CheckInPanel />
        <p>久坐工作时，可以每隔约 1 小时活动一轮。保持自然呼吸，动作轻缓，不舒服就减小幅度或跳过。</p>
        <p class="warning">
          <strong>请勿用手拉压头颈。</strong>
          如疼痛明显加重，或出现麻木、无力、头晕等异常，请立即停止并就医。
        </p>
        <nav aria-label="练习顺序">
          <button
            v-for="(exercise, index) in exercises"
            :key="exercise.title"
            :aria-current="index === current ? 'step' : undefined"
            @click="current = index"
          >
            <span>{{ index + 1 }}</span>{{ exercise.title }}
          </button>
        </nav>

        <article aria-live="polite">
          <svg
            :viewBox="`${active.x} 240 284 322`"
            role="img"
            :aria-label="active.title + '示意图'"
          >
            <image :href="illustration" width="1536" height="1024" />
          </svg>
          <section>
            <h2>{{ active.title }} <small>约 {{ active.duration }}</small></h2>
            <p>{{ active.purpose }}</p>
            <ol>
              <li v-for="step in active.steps" :key="step">{{ step }}</li>
            </ol>
            <p v-if="last"><strong>练习结束后，起身走动约 1 分钟，让视线离开屏幕。</strong></p>
            <el-button :disabled="current === 0" @click="current--">上一个</el-button>
            <el-button type="primary" @click="current = last ? 0 : current + 1">
              {{ last ? "回到第一个" : "下一个动作" }}
            </el-button>
          </section>
        </article>

        <details>
          <summary>常见错误</summary>
          <p>避免用力压肩、一直挺胸、用手强拉头部、快速甩头、绕头画大圈、弹震或憋气。不要拉伸到疼痛或明显酸胀，也不要在不适加重时坚持做完。</p>
        </details>
        <details>
          <summary>如何记录练习感受</summary>
          <p>连续几天用 0–10 分记录练习前后的不适程度，记下哪些动作让你舒服或加重不适。反复诱发不适的动作先暂停，把记录带给康复医学科医生或物理治疗师评估。</p>
          <p>这套动作仅用于温和活动，不能替代诊断或治疗。近期有多部位酸痛时，请按计划完成综合内科评估。</p>
        </details>
      </main>
    </PageContent>
  </PageContainer>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import illustration from "./exercises.png";
import { exercises } from "./exercises";
import CheckInPanel from "./CheckInPanel.vue";

const current = ref(0);
const active = computed(() => exercises[current.value]);
const last = computed(() => current.value === exercises.length - 1);
</script>

<style scoped>
.guide {
  max-width: 1000px;
  margin: auto;
  padding: 0 8px 20px;
  line-height: 1.75;
}
p {
  margin: 0 0 12px;
}
.warning {
  padding: 10px 14px;
  border-radius: 8px;
  background: var(--el-color-warning-light-9);
  border-left: 3px solid var(--el-color-warning);
}
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 18px 0 12px;
}
nav button[aria-current], nav button:hover {
  color: var(--el-color-primary);
  border-color: currentColor;
  background: var(--el-color-primary-light-9);
}
nav button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px;
  font: inherit;
  white-space: nowrap;
  color: inherit;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  cursor: pointer;
}
nav span {
  width: 22px;
  line-height: 22px;
  border-radius: 50%;
  background: var(--el-fill-color);
}
[aria-current] span {
  background: var(--el-color-primary);
  color: white;
}
article {
  display: grid;
  grid-template-columns: min(33%, 284px) 1fr;
  align-items: center;
  gap: 28px;
  padding: 24px;
  margin-bottom: 12px;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-light);
  border-radius: 12px;
}
svg {
  display: block;
  width: 100%;
  overflow: hidden;
  border-radius: 10px;
}
h2 {
  margin: 0;
  font-size: 22px;
}
small {
  margin-left: 8px;
  font-size: 14px;
  font-weight: normal;
  color: var(--el-color-primary);
}
h2 + p, details p {
  color: var(--el-text-color-regular);
}
ol {
  padding-left: 1.5em;
  font-size: 15px;
}
li {
  margin-bottom: 8px;
  padding-left: 4px;
}
li::marker {
  color: var(--el-color-primary);
  font-weight: bold;
}
details {
  border-bottom: 1px solid var(--el-border-color-light);
}
summary {
  padding: 10px 0;
  cursor: pointer;
  font-weight: 600;
}
@media (max-width: 720px) {
  article {
    grid-template-columns: 1fr;
    gap: 12px;
    padding: 14px;
  }
  svg {
    width: 180px;
    margin: auto;
  }
}
</style>
