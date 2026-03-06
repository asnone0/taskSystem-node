const express = require("express");
const router = express.Router();
const {
  loginAsync,
  registerAsync,
  logoutAsync,
  getCurrentUserAsync,
  changePasswordAsync,
} = require("./function/basic");

// 登录接口
router.post("/login", loginAsync);

// 注册接口
router.post("/register", registerAsync);

// 退出登录
router.post("/logout", logoutAsync);

// 获取当前用户信息
router.get("/current", getCurrentUserAsync);

// 修改密码
router.post("/changePassword", changePasswordAsync);

module.exports = router;
