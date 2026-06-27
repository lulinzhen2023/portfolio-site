# 简易作品展示 (Node + Express + SQLite)

说明
- 技术栈：Node.js + Express + EJS + SQLite (better-sqlite3)
- 前端：Bootstrap
- 后台：简单密码登录（通过环境变量 ADMIN_PASSWORD 控制）
- 图片：可上传（保存到 public/uploads）或填写外链

快速运行
1. 解压并进入项目目录：
   unzip site.zip
   cd portfolio-site

2. 安装依赖：
   npm install

3. 创建 .env（参考 .env.example）：
   cp .env.example .env
   编辑 .env，设置 ADMIN_PASSWORD 和 SESSION_SECRET

4. 启动：
   npm start
   打开 http://localhost:3000
   管理后台：/admin/login

开发：
- 使用 nodemon: npm run dev

部署建议
- 可用 Docker：docker build -t portfolio-site . && docker run -p 3000:3000 -e ADMIN_PASSWORD=... portfolio-site
- 可推到 Heroku（设置环境变量 ADMIN_PASSWORD, SESSION_SECRET）

目录结构（主要）
- app.js
- db.js
- package.json
- views/
- public/css/
- public/uploads/
- data/ (site.db 会自动创建)
