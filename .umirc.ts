import { defineConfig } from 'umi';

// 保持 Umi 默认配置：不显式配置 polyfill（与官方 ant-design-pro 模板默认行为一致）
export default defineConfig({
  npmClient: 'npm',
});
