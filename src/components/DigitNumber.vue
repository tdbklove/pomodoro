<template>
  <svg
    data-name="圖層_1"
    version="1.1"
    :viewBox="data === ':' ? '134 0 120 680.66' : '0 0 388.21 680.66'"
    :class="{ colon: data === ':' }"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect :class="{ active: '02356789'.includes(data) }" x="32.1" y="0" width="324.01" height="37.21" rx="18.6" ry="18.6" />
    <rect :class="{ active: '01234789'.includes(data) }" x="356.11" y="44.66" width="32.1" height="267.06" rx="16.05" ry="16.05" />
    <rect :class="{ active: '2345689'.includes(data) }" x="32.1" y="321.73" width="324.01" height="37.21" rx="18.6" ry="18.6" />
    <rect :class="{ active: '045689'.includes(data) }" x="0" y="44.66" width="32.1" height="267.06" rx="16.05" ry="16.05" />
    <rect :class="{ active: '013456789'.includes(data) }" x="356.11" y="368.94" width="32.1" height="267.06" rx="16.05" ry="16.05" />
    <rect :class="{ active: '0235689'.includes(data) }" x="32.1" y="643.45" width="324.01" height="37.21" rx="18.6" ry="18.6" />
    <rect :class="{ active: '0268'.includes(data) }" x="0" y="368.94" width="32.1" height="267.06" rx="16.05" ry="16.05" />
    <circle :class="{ active: data === ':' }" cx="194.1" cy="178.19" r="19.67" />
    <circle :class="{ active: data === ':' }" cx="194.1" cy="522.14" r="19.67" />
  </svg>
</template>

<script setup>
defineProps({
  color: String,
  data: String,
})
</script>

<style scoped>
svg {
  flex: 4 1 0;
  min-width: 0;
  overflow: visible;
}

.colon {
  flex-grow: 1.3;
}

/*
  用同色外框把筆畫加粗，沒亮的筆畫留下淡淡的痕跡
  亮和沒亮用同一個顏色、只改透明度，熄滅時才不會閃出別的顏色
*/
rect {
  fill: v-bind(color);
  stroke: v-bind(color);
  stroke-width: 26;
  opacity: 0.1;
  transition: opacity 0.2s;
}

.colon rect {
  display: none;
}

circle {
  fill: transparent;
  stroke: transparent;
  stroke-width: 34;
}

rect.active {
  opacity: 1;
}

circle.active {
  fill: v-bind(color);
  stroke: v-bind(color);
}
</style>
