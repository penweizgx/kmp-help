import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';

import LocaleImage from './components/LocaleImage.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('LocaleImage', LocaleImage);
  },
} satisfies Theme;
