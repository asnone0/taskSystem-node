const express = require("express");
const router = express.Router();
const user = require("../modules/user/index");
const role = require("../modules/role/index");
const team = require("../modules/team/index");
const order = require("../modules/order/index");
const task = require("../modules/task/index");
const permission = require("../modules/permission/index");

const { uploadAsync } = require("../modules/upload/function/basic");
const multer = require("multer");
const { checkPermission } = require("../modules/middleware/auth"); // 引入权限中间件

// 配置 multer 存储路径和文件名
const storage = multer.diskStorage({
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

function initRouter(path, route) {
  for (let key in route) {
    const { method, path: routePath, handler, permission } = route[key];
    // 如果路由配置了 permission，则添加权限验证中间件
    const middlewares = permission ? [checkPermission(permission)] : [];
    router[method](path + routePath, ...middlewares, handler);
  }
}

// 用户模块（需要权限验证）
initRouter("/users", user);

// 角色模块（需要权限验证）
initRouter("/roles", role);

// 权限模块
initRouter("/permissions", permission);

// 团队模块
initRouter("/teams", team);

// 商单模块
initRouter("/orders", order);

// 任务模块
initRouter("/tasks", task);

// 上传接口
router.post("/upload", upload.single("file"), uploadAsync);

module.exports = router;