<template>
  <n-config-provider :theme="darkTheme" :theme-overrides="themeOverrides">
    <n-message-provider>
      <router-view />
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { NConfigProvider, NMessageProvider, darkTheme } from 'naive-ui'
import type { GlobalThemeOverrides } from 'naive-ui'

const themeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#18a058',
    primaryColorHover: '#36ad6a',
    primaryColorPressed: '#0c7a43',
    bodyColor: '#13131f',
    cardColor: '#1e1e2e',
    borderColor: '#2d2d3f',
    textColorBase: '#d0d0e0',
  },
  Button: {
    colorPrimary: '#18a058',
    colorHoverPrimary: '#36ad6a',
    borderRadiusMedium: '8px',
  },
}
</script>

<style>
* { box-sizing: border-box; margin: 0; padding: 0; }

html, body, #app {
  height: 100%;
  font-family: 'PingFang SC', 'Microsoft YaHei', 'Helvetica Neue', sans-serif;
}

:root {
  color-scheme: dark;
}
</style>
