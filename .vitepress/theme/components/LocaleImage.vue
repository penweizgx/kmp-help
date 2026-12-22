<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData, withBase } from 'vitepress';

const props = withDefaults(
  defineProps<{
    /** 相对于 public/screenshots/{locale}/ 的图片路径，例如 "attendance/daily-roster.png" */
    src: string;
    /** 无障碍替代文本 */
    alt: string;
    /** 可选图注 */
    caption?: string;
    /** 缺失时的回退语言 */
    fallbackLocale?: string;
  }>(),
  {
    caption: '',
    fallbackLocale: 'zh-CN',
  },
);

const { lang } = useData();
const usedFallback = ref(false);
const zoomed = ref(false);

const normalizedSrc = computed(() => props.src.replace(/^\/+/, ''));
const activeLocale = computed(() => lang.value || props.fallbackLocale);

const ASSET_REV = '20261222-2';

const primaryUrl = computed(() =>
  withBase(`/screenshots/${activeLocale.value}/${normalizedSrc.value}?v=${ASSET_REV}`),
);
const fallbackUrl = computed(() =>
  withBase(`/screenshots/${props.fallbackLocale}/${normalizedSrc.value}?v=${ASSET_REV}`),
);

const currentUrl = computed(() =>
  usedFallback.value ? fallbackUrl.value : primaryUrl.value,
);

watch(
  () => [activeLocale.value, normalizedSrc.value],
  () => {
    usedFallback.value = false;
  },
);

function handleError() {
  if (!usedFallback.value && activeLocale.value !== props.fallbackLocale) {
    usedFallback.value = true;
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && zoomed.value) {
    zoomed.value = false;
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <figure class="locale-image-figure">
    <div
      class="locale-image-frame"
      role="button"
      tabindex="0"
      :aria-label="alt"
      @click="zoomed = true"
      @keydown.enter.prevent="zoomed = true"
      @keydown.space.prevent="zoomed = true"
    >
      <img
        :src="currentUrl"
        :alt="alt"
        loading="lazy"
        decoding="async"
        @error="handleError"
      />
      <span v-if="usedFallback" class="locale-image-fallback-badge">
        Fallback: {{ fallbackLocale }}
      </span>
    </div>
    <figcaption v-if="caption" class="locale-image-caption">
      {{ caption }}
    </figcaption>

    <Teleport to="body">
      <div
        v-if="zoomed"
        class="locale-image-lightbox"
        role="dialog"
        aria-modal="true"
        :aria-label="alt"
        @click="zoomed = false"
      >
        <img :src="currentUrl" :alt="alt" />
      </div>
    </Teleport>
  </figure>
</template>
