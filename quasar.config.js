// Тихата аксиома — Quasar configuration
// https://v2.quasar.dev/quasar-cli-vite/quasar-config-file

import { defineConfig } from "#q-app";

export default defineConfig((ctx) => {
  return {
    boot: ["gbh", "fonts", "i18n"],

    css: ["app.scss"],

    extras: ["material-icons"],

    build: {
      // <gbh-hub-link> е custom element от gamebookhub.com/embed/hub-link.js
      viteVuePluginOptions: {
        template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('gbh-') } }
      },
      target: {
        browser: "baseline-widely-available",
      },
      vueRouterMode: "hash",
      publicPath: "/silentaxiom/",

      vitePlugins: [
        [
          "@intlify/unplugin-vue-i18n/vite",
          {
            // messages use named tokens, e.g. {n}
            runtimeOnly: false,
            ssr: ctx.mode.ssr || ctx.mode.ssg,
            include: [ctx.appPaths.resolve.app("src/i18n")],
          },
        ],
      ],

      extendViteConf(viteConf) {
        viteConf.build = viteConf.build || {};
        viteConf.build.chunkSizeWarningLimit = 1500;
      },
    },

    devServer: {
      open: true,
    },

    framework: {
      config: {
        dark: true,
        brand: {
          primary: "#7fd1ff",
          secondary: "#9b8cff",
          accent: "#ff7a59",
          positive: "#5be3a4",
          negative: "#ff5c7a",
          info: "#7fd1ff",
          warning: "#ffc65c",
          dark: "#0b0f17",
          "dark-page": "#05070c",
        },
        notify: { position: "top", timeout: 2600 },
      },
      plugins: ["Notify", "Dialog", "LocalStorage"],
    },

    animations: ["fadeIn", "fadeOut", "fadeInUp"],
  };
});
