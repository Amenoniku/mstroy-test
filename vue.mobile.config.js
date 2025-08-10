const { defineConfig } = require("@vue/cli-service");
const path = require("path");

module.exports = defineConfig({
  transpileDependencies: true,
  publicPath: "./",
  outputDir: "dist-mobile",
  indexPath: "index.html",

  // Мобильная конфигурация
  pages: {
    index: {
      entry: "src/mobile/main.ts",
      template: "public/index.html",
      filename: "index.html",
      title: "MStroy TreeView Mobile",
      chunks: ["chunk-vendors", "chunk-common", "index"],
    },
  },

  configureWebpack: {
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
      },
    },
    optimization: {
      splitChunks: {
        chunks: "all",
        cacheGroups: {
          vendor: {
            name: "chunk-vendors",
            test: /[\\/]node_modules[\\/]/,
            priority: 10,
            chunks: "initial",
          },
          common: {
            name: "chunk-common",
            minChunks: 2,
            priority: 5,
            chunks: "initial",
          },
        },
      },
    },
  },

  devServer: {
    port: 8082,
    open: false,
    host: "0.0.0.0",
    allowedHosts: "all",
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "*",
      "Access-Control-Allow-Headers": "*",
    },
  },

  chainWebpack: (config) => {
    // Мобильные оптимизации
    config.optimization.minimize(true);

    // Включить source maps для отладки
    if (process.env.NODE_ENV === "development") {
      config.devtool("eval-source-map");
    }

    // Удалить prefetch и preload для мобильной версии
    config.plugins.delete("prefetch-index");
    config.plugins.delete("preload-index");

    // Оптимизация изображений для мобильных устройств
    config.module
      .rule("images")
      .test(/\.(png|jpe?g|gif|webp)(\?.*)?$/)
      .use("url-loader")
      .loader("url-loader")
      .options({
        limit: 4096,
        fallback: {
          loader: "file-loader",
          options: {
            name: "img/[name].[hash:8].[ext]",
          },
        },
      });
  },

  css: {
    extract:
      process.env.NODE_ENV === "production"
        ? {
            ignoreOrder: true,
          }
        : false,
    sourceMap: process.env.NODE_ENV === "development",
  },

  productionSourceMap: false,

  // PWA-конфигурация для мобильной версии
  pwa: {
    name: "MStroy TreeView",
    themeColor: "#2c3e50",
    msTileColor: "#2c3e50",
    appleMobileWebAppCapable: "yes",
    appleMobileWebAppStatusBarStyle: "black",

    workboxPluginMode: "InjectManifest",
    workboxOptions: {
      swSrc: "public/sw.js",
      swDest: "sw.js",
    },

    manifestOptions: {
      name: "MStroy TreeView",
      short_name: "TreeView",
      description: "Мобильный просмотрщик и редактор древовидных данных",
      display: "standalone",
      orientation: "portrait",
      background_color: "#2c3e50",
      theme_color: "#2c3e50",
      start_url: "./",
      icons: [
        {
          src: "./img/icons/android-chrome-192x192.png",
          sizes: "192x192",
          type: "image/png",
        },
        {
          src: "./img/icons/android-chrome-512x512.png",
          sizes: "512x512",
          type: "image/png",
        },
      ],
    },
  },
});
