# umi-promise-try-repro

最小复现：Umi 4 默认 `polyfill`（未显式配置 `polyfill`）会将 `core-js@3.34.0` 的实验性模块 `esnext.promise.try` 打包进产物，`forced: true` 覆盖浏览器原生 `Promise.try`，且不转发回调参数（`Promise.try(fn, ...args)` 的参数被丢弃）。

本问题会影响所有在运行时调用 `Promise.try(fn, ...args)` 的第三方库。实测案例中导致 `pdfjs-dist@6.5.438` 主线程 `MessageHandler` 派发 `Promise.try(action, data.data)` 时回调收到 `undefined`，PDF 预览第 3 页左右开始永久卡在 loading（控制台报 `getOperatorList - ignoring XObject: "UnknownErrorException: undefined is not iterable"`）。

## 复现步骤

```bash
npm install
npm run dev
# 或 npm run build 后用任意静态服务器预览 dist/index.html
```

打开页面后查看页面顶部结论：

- 预期：`Promise.try(fn, arg1, arg2)` 应将参数转发给 `fn`（现代 Chrome 原生支持）。
- 实际（已实测确认）：`BUG 复现：Promise.try 丢失了参数！期望 forwarded 为 3 元素数组，实际收到 undefined；argCount=0（期望 3）`，同时 `Promise.try.toString()` 被 core-js 伪装显示为 `[native code]`。

## 根因

- `umi@4.7.28`（及最新 `4.7.50` 的 `@umijs/preset-umi`）依赖锁定 `core-js@3.34.0`。
- 默认 `polyfill` 入口为 `import 'core-js'`，经 `preset-env`（`useBuiltIns: 'entry'`, `corejs: '3.34'`, `DEFAULT_BROWSER_TARGETS` 含 `chrome: 80`）展开后包含 `core-js/modules/esnext.promise.try.js`（构建后可在 `src/.umi-production/core/polyfill.ts` 中看到该 import）。
- 该模块 `forced: true` 且调用 `perform(callbackfn)` 不传参，覆盖了浏览器原生 `Promise.try`。

## 临时规避

在 `.umirc.ts` / `config/config.ts` 中配置：

```ts
export default defineConfig({
  polyfill: {
    imports: ['core-js/stable'],
  },
});
```
