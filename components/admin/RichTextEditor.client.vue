<script setup lang="ts">
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css'

const model = defineModel<string>({ default: '' })
</script>

<template>
  <QuillEditor v-model:content="model" content-type="html" theme="snow" toolbar="full" />
</template>
