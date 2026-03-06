// server.js
const express = require("express");
const cors = require("cors");
const path = require("path");
const mime = require("mime-types");
const expressJWT = require("express-jwt");
const http = require("http");

// 主服务 Express 实例
const server = express();

// 加载配置文件
const config = require("./config/config");

// 路由模块
const setupRoutes = require("./pages/router/index");

// 设置信任代理
server.set("trust proxy", true);

// 启用 CORS 跨域支持
server.use(cors());

// 解析 JSON 和 URL 编码请求体
server.use(express.json());
server.use(express.urlencoded({ extended: false }));

// 静态资源服务
server.use(
  express.static(path.join(__dirname, "public"), {
    setHeaders: (res, filePath) => {
      const contentType = mime.lookup(filePath);
      if (contentType) {
        res.set("Content-Type", contentType);
      }
    },
  }),
);

// JWT 身份验证中间件
server.use(
  "/api",
  expressJWT({ secret: config.jwtSecretKey }).unless({
    path: [/^\/api\/auth/, /^\/wechat/, /^\/api\/chat/], // 排除聊天接口
  }),
);

// JWT 错误处理中间件
server.use((err, req, res, next) => {
  if (err.name === "UnauthorizedError") {
    return res.status(401).json({ message: "身份认证失败" });
  }
  next(err);
});

// 注册 API 路由
setupRoutes(server);

// SPA 前端路由兜底
server.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

server.get(/^\/(?!api|public).*/, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// 创建 HTTP 服务器并挂载 socket.io
const httpServer = http.createServer(server);

// 启动服务器
const HTTP_PORT = 8089;
httpServer.listen(HTTP_PORT, async () => {
  console.log(`✅ HTTP 服务器已启动：http://127.0.0.1:${HTTP_PORT}`);
});
