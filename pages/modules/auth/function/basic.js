const {
  successSend,
  errSend,
  sqlOperate,
  successTotalSend,
} = require("../../../common/publicOperate");

const axios = require("axios");
const config = require("../../../../config/config");
const jwt = require("jsonwebtoken");
const moment = require("moment");
const bcrypt = require("bcryptjs");

// 用户登录
const loginAsync = async (req, res) => {
  try {
    const data = req.body;

    // 验证必填字段
    if (!data.username || !data.password) {
      return errSend(res, "用户名和密码不能为空");
    }

    // 查询用户信息（关联角色表获取权限）
    const selectSql = `
      SELECT u.id, u.username, u.email, u.name, u.role_id, u.password,
             r.name as role_name, r.permissions
      FROM sys_user u
      LEFT JOIN sys_role r ON u.role_id = r.id
      WHERE u.username = '${data.username}' AND u.del = 0
    `;

    const list = await sqlOperate(selectSql, res);

    if (!list || list.length == 0) {
      return errSend(res, "用户不存在");
    }

    const user = list[0];

    // 验证密码
    const passwordMatch = await bcrypt.compare(data.password, user.password);
    if (!passwordMatch) {
      return errSend(res, "密码错误");
    }

    // 根据角色 ID 查询权限列表（关联权限表获取权限名称等详情）
    const permissionSql = `
      SELECT p.id, p.name, p.code, p.type, p.parent_id, p.path, p.icon, p.sort
      FROM sys_permission p
      INNER JOIN sys_role_permission rp ON p.id = rp.permission_id
      WHERE rp.role_id = ${user.role_id} AND p.del = 0
      ORDER BY p.sort ASC
    `;
    const permissionList = await sqlOperate(permissionSql, res);

    // 生成 JWT Token（包含用户信息和权限）
    const tokenPayload = {
      id: user.id,
      username: user.username,
      name: user.name,
      role_id: user.role_id,
      role_name: user.role_name,
      permissions: user.permissions ? JSON.parse(user.permissions) : {},
    };

    const tokenStr = jwt.sign(tokenPayload, config.jwtSecretKey, {
      expiresIn: "10h",
    });

    // 返回数据（不包含密码）
    const responseData = {
      token: "Bearer " + tokenStr,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name,
        role_id: user.role_id,
        role_name: user.role_name,
        permissions: tokenPayload.permissions,
      },
      permissionList: permissionList || [],
    };

    successSend(res, responseData);
  } catch (err) {
    console.log(err);
    errSend(res, "登录失败");
  }
};

// 用户注册
const registerAsync = async (req, res) => {
  try {
    const data = req.body;

    // 验证必填字段
    if (!data.username || !data.password) {
      return errSend(res, "用户名和密码不能为空");
    }

    // 检查用户名是否已存在
    const checkSql = `SELECT id FROM sys_user WHERE username = '${data.username}' AND del = 0`;
    const existList = await sqlOperate(checkSql, res);

    if (existList && existList.length > 0) {
      return errSend(res, "用户名已存在");
    }

    // 密码加密（10 轮 salt）
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // 默认分配普通成员角色（role_id = 2，根据初始化数据）
    const roleId = data.role_id || 2;

    // 插入新用户
    const insertSql = `
      INSERT INTO sys_user (username, password, email, name, role_id) 
      VALUES ('${data.username}', '${hashedPassword}', '${data.email || ""}', '${data.name || ""}', ${roleId})
    `;

    await sqlOperate(insertSql, res);

    successSend(res, {
      message: "注册成功",
      username: data.username,
    });
  } catch (err) {
    console.log(err);
    errSend(res, "注册失败");
  }
};

// 退出登录（前端删除 token 即可，服务端可记录日志）
const logoutAsync = async (req, res) => {
  try {
    // 可在此处记录退出日志或使 token 失效
    successSend(res, { message: "退出成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "退出失败");
  }
};

// 获取当前用户信息（通过 token）
const getCurrentUserAsync = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return errSend(res, "未提供认证令牌");
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, config.jwtSecretKey);

    // 重新查询最新用户信息
    const selectSql = `
      SELECT u.id, u.username, u.email, u.name, u.role_id,
             r.name as role_name, r.permissions
      FROM sys_user u
      LEFT JOIN sys_role r ON u.role_id = r.id
      WHERE u.id = ${decoded.id} AND u.del = 0
    `;

    const list = await sqlOperate(selectSql, res);

    if (!list || list.length == 0) {
      return errSend(res, "用户不存在");
    }

    const user = list[0];

    // 查询权限列表
    const permissionSql = `
      SELECT p.id, p.name, p.code, p.type, p.parent_id, p.path, p.icon, p.sort
      FROM sys_permission p
      INNER JOIN sys_role_permission rp ON p.id = rp.permission_id
      WHERE rp.role_id = ${user.role_id} AND p.del = 0
      ORDER BY p.sort ASC
    `;
    const permissionList = await sqlOperate(permissionSql, res);

    successSend(res, {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      role_id: user.role_id,
      role_name: user.role_name,
      permissions: user.permissions ? JSON.parse(user.permissions) : {},
      permissionList: permissionList || [],
    });
  } catch (err) {
    console.log(err);
    errSend(res, "获取用户信息失败");
  }
};

// 修改密码
const changePasswordAsync = async (req, res) => {
  try {
    const data = req.body;
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return errSend(res, "未提供认证令牌");
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, config.jwtSecretKey);

    if (!data.oldPassword || !data.newPassword) {
      return errSend(res, "旧密码和新密码不能为空");
    }

    // 验证旧密码
    const selectSql = `SELECT password FROM sys_user WHERE id = ${decoded.id} AND del = 0`;
    const list = await sqlOperate(selectSql, res);

    if (!list || list.length == 0) {
      return errSend(res, "用户不存在");
    }

    const passwordMatch = await bcrypt.compare(
      data.oldPassword,
      list[0].password,
    );
    if (!passwordMatch) {
      return errSend(res, "旧密码错误");
    }

    // 加密新密码
    const hashedPassword = await bcrypt.hash(data.newPassword, 10);

    // 更新密码
    const updateSql = `UPDATE sys_user SET password = '${hashedPassword}', update_time = CURRENT_TIMESTAMP WHERE id = ${decoded.id}`;
    await sqlOperate(updateSql, res);

    successSend(res, { message: "密码修改成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "修改密码失败");
  }
};

module.exports = {
  loginAsync,
  registerAsync,
  logoutAsync,
  getCurrentUserAsync,
  changePasswordAsync,
};
