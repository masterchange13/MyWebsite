<template>
  <Toolbar class="editor-toolbar" :editor="editor" :default-config="toolbarConfig" :mode="mode" />
  <Editor class="editor-body" :model-value="modelValue" :default-config="editorConfig" :mode="mode" @update:model-value="$emit('update:modelValue', $event)" @on-created="created" />
</template>
<script setup>
import { shallowRef, onBeforeUnmount } from 'vue'
import { i18nChangeLanguage } from '@wangeditor/editor'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { locale } from '@/i18n'
defineProps({ modelValue: { type: String, default: '' }, toolbarConfig: Object, editorConfig: Object, mode: { type: String, default: 'default' } })
const emit = defineEmits(['update:modelValue', 'created'])
const editor = shallowRef()
i18nChangeLanguage(locale.value)
function created(value) { editor.value = value; emit('created', value) }
onBeforeUnmount(() => editor.value?.destroy())
</script>
