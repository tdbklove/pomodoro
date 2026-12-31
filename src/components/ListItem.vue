<template>
  <li class="plank" :class="{ finished }">
    <img alt="" class="plank-img" :src="finished ? imgWedge : imgTomato" />

    <v-text-field
      v-if="edit"
      ref="textField"
      v-model="model"
      autofocus
      density="compact"
      hide-details="auto"
      label="修改事項"
      :rules="[rules.required(), rules.minLength(3)]"
      variant="outlined"
      @keydown.enter="onEnter"
      @keydown.esc="cancelEdit"
    />
    <span v-else class="text">
      {{ item.text }}
      <small v-if="next">下一項</small>
    </span>

    <span class="buttons">
      <template v-if="edit">
        <v-btn aria-label="取消修改" icon="mdi-undo" size="small" variant="text" @click="cancelEdit" />
        <v-btn aria-label="儲存修改" icon="mdi-check" size="small" variant="text" @click="submitEdit" />
      </template>
      <template v-else>
        <v-btn
          v-if="!finished"
          :aria-label="`修改 ${item.text}`"
          icon="mdi-pencil"
          size="small"
          variant="text"
          @click="startEdit"
        />
        <v-btn
          :aria-label="`刪除 ${item.text}`"
          icon="mdi-delete"
          size="small"
          variant="text"
          @click="emit('delete')"
        />
      </template>
    </span>
  </li>
</template>

<script setup>
import { ref, useTemplateRef } from 'vue'
import { useRules } from 'vuetify'
import imgTomato from '@/assets/icon.png'
import imgWedge from '@/assets/tomato/wedge.webp'

const rules = useRules()

const props = defineProps({
  item: {
    type: Object,
  },
  // 是不是下一個要做的事項
  next: Boolean,
  // 是不是已完成的事項，已完成的只能刪除
  finished: Boolean,
})

const emit = defineEmits(['update', 'delete'])

const textField = useTemplateRef('textField')

const edit = ref(false)
const model = ref('')

const startEdit = () => {
  model.value = props.item.text
  edit.value = true
}

const cancelEdit = () => {
  edit.value = false
}

const submitEdit = () => {
  if (!textField.value.isValid) return
  emit('update', model.value)
  edit.value = false
}

const onEnter = (event) => {
  // 注音選字時按的 Enter 不算送出
  if (event.isComposing) return
  submitEdit()
}
</script>

<style scoped>
li {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 60px;
  padding: 8px 8px 8px 14px;
}

/* 番茄比木板高一點，像放在上面 */
.plank-img {
  flex: none;
  width: 48px;
  margin-block: -12px 0;
  transform-origin: 50% 90%;
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

li:hover .plank-img {
  transform: rotate(-12deg) scale(1.1);
}

.text {
  flex: 1;
  min-width: 0;
  font-weight: 600;
  overflow-wrap: anywhere;
}

small {
  display: inline-block;
  margin-left: 6px;
  padding: 1px 10px;
  border-radius: 99px;
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  font-size: 0.75rem;
  white-space: nowrap;
}

.buttons {
  display: flex;
  flex: none;
}

.finished .text {
  font-weight: 400;
  text-decoration: line-through;
  text-decoration-thickness: 2px;
  text-decoration-color: rgba(var(--v-theme-primary), 0.6);
}

@media (prefers-reduced-motion: reduce) {
  .plank-img {
    transition: none;
  }
}
</style>
