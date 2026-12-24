# New API Intro

基于 Vue 3 和 Vite 的 API 服务介绍页面。

## 本地开发

```bash
pnpm install
pnpm dev
```

## 构建与预览

```bash
pnpm build
pnpm preview
```

生产文件生成在 `dist/` 目录。部署前可在 `public/config/index.js` 修改站点地址和页面内容配置。

## Nginx 跨域配置

将配置放入提供页面和静态资源的 `server` 块中。

```nginx
# ===== 跨域配置（全局） =====
# 1. 允许所有来源（测试用）
add_header 'Access-Control-Allow-Origin' '*' always;
# 2. 允许的方法
add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;
# 3. 允许的请求头
add_header 'Access-Control-Allow-Headers' 'DNT,User-Agent,X-Requested-With,If-Modified-Since,Cache-Control,Content-Type,Range' always;
# 4. 预检缓存时间
add_header 'Access-Control-Max-Age' 1728000 always;

# 处理 OPTIONS 请求（提前返回 204）
if ($request_method = 'OPTIONS') {
    return 204;
}
```

Vue 单页应用需要将未匹配的前端路由回退到 `index.html`，在 `server` 块中添加：

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```
