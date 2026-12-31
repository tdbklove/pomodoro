<template>
  <v-container class="page">
    <section>
      <h1>未完成<span v-if="list.items.length > 0" class="count">{{ list.items.length }}</span></h1>

      <v-text-field
        ref="newItemTextField"
        v-model="newItem"
        class="new-item"
        clearable
        flat
        hint="三個字以上才能新增"
        label="新增事項"
        rounded="pill"
        :rules="[rules.required(), rules.minLength(3)]"
        variant="solo"
        @keydown.enter="onEnter"
        @update:focused="onNewItemFocusUpdate"
      >
        <template #append>
          <v-btn aria-label="新增事項" :color="accentColor" flat icon="mdi-plus" @click="addItem" />
        </template>
      </v-text-field>

      <TransitionGroup class="items" name="item" tag="ul">
        <list-item
          v-for="(item, idx) in list.items"
          :key="item.id"
          :item="item"
          :next="idx === 0"
          @delete="list.delItem(item.id)"
          @update="(text) => list.editItem(item.id, text)"
        />
      </TransitionGroup>

      <div v-if="list.items.length === 0" class="empty">
        <img alt="" :src="imgRound" />
        <p>砧板空空的，加一件事來切吧</p>
      </div>
    </section>

    <section>
      <h1>
        已完成<span v-if="list.finishedItems.length > 0" class="count">{{
          list.finishedItems.length
        }}</span>
      </h1>

      <TransitionGroup class="items" name="item" tag="ul">
        <list-item
          v-for="item in list.finishedItems"
          :key="item.id"
          finished
          :item="item"
          @delete="list.delFinishedItem(item.id)"
        />
      </TransitionGroup>

      <div v-if="list.finishedItems.length === 0" class="empty">
        <img alt="" :src="imgWedge" />
        <p>每完成一件事，這裡就多一瓣番茄</p>
      </div>
    </section>
  </v-container>
</template>

<script setup>
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { useRules } from 'vuetify'
import imgRound from '@/assets/tomato/round.webp'
import imgWedge from '@/assets/tomato/wedge.webp'
import ListItem from '@/components/ListItem.vue'
import { useListStore } from '@/stores/list'
import { useTimeStore } from '@/stores/time'

const rules = useRules()
const list = useListStore()
const time = useTimeStore()

const newItem = ref('')
const newItemTextField = useTemplateRef('newItemTextField')

const accentColor = computed(() => (time.isBreakTime ? 'secondary' : 'primary'))

const addItem = () => {
  if (!newItemTextField.value.isValid) return

  list.addItem(newItem.value)

  newItemTextField.value.reset()
}

const onEnter = (event) => {
  // 注音選字時按的 Enter 不算送出
  if (event.isComposing) return
  addItem()
}

const onNewItemFocusUpdate = async (focus) => {
  if (!focus && !newItem.value) {
    await nextTick()
    newItemTextField.value.resetValidation()
  }
}
</script>

<route lang="yaml">
meta:
  title: 事項
</route>

<style scoped>
.page {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  align-items: start;
  gap: 48px;
}

.count {
  display: inline-grid;
  place-items: center;
  min-width: 1.7em;
  height: 1.7em;
  margin-left: 10px;
  padding-inline: 0.4em;
  border-radius: 99px;
  background: rgba(var(--v-theme-bar), 0.75);
  color: rgb(var(--v-theme-on-bar));
  font-size: 1.1rem;
  vertical-align: middle;
}

.new-item {
  margin-bottom: 20px;
}

.items {
  position: relative;
  display: grid;
  gap: 22px;
  padding: 0;
  list-style: none;
}

.empty {
  display: grid;
  justify-items: center;
  gap: 12px;
  padding: 24px 16px;
  text-align: center;
}

.empty img {
  width: 120px;
}

.empty p {
  margin: 0;
}

/* 新增時掉到砧板上，刪除時滑出去 */
.item-enter-active,
.item-move {
  transition:
    transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
    opacity 0.2s;
}

.item-enter-from {
  opacity: 0;
  transform: translateY(-50px) rotate(-3deg);
}

.item-leave-active {
  position: absolute;
  width: 100%;
  transition:
    transform 0.3s ease-in,
    opacity 0.3s ease-in;
}

.item-leave-to {
  opacity: 0;
  transform: translateX(80px) rotate(8deg);
}

@media (prefers-reduced-motion: reduce) {
  .item-enter-active,
  .item-move,
  .item-leave-active {
    transition: none;
  }
}
</style>
