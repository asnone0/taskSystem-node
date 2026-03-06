const {
  successSend,
  errSend,
  sqlOperate,
  successTotalSend,
} = require("../../../common/publicOperate");

const bcrypt = require("bcryptjs");
const moment = require("moment");

// 密码加密
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

// 密码验证
const verifyPassword = async (password, hash) => {
  return await bcrypt.compare(password, hash);
};

// 从 req.user 获取用户信息
const getUserInfo = (req) => {
  if (!req.user || !req.user.id) {
    return null;
  }
  return {
    id: req.user.id,
    username: req.user.username,
    role_id: req.user.role_id,
  };
};

// 获取全部用户（用于前端选择器）
const getAllUsersForSelectorAsync = async (req, res) => {
  try {
    const { keyword } = req.query;

    // 构建查询条件
    let whereSql = `where u.del = 0`;

    // 支持关键词搜索（用户名或姓名）
    if (keyword) {
      whereSql += ` and (u.username like '%${keyword}%' or u.name like '%${keyword}%')`;
    }

    // 只返回选择器需要的字段，关联角色表获取 role_name
    const selectSql = `select u.id, u.username, u.name, u.role_id, r.name as role_name 
      from sys_user u 
      left join sys_role r on u.role_id = r.id 
      ${whereSql} 
      order by u.id asc`;
    const list = await sqlOperate(selectSql, res);

    successSend(res, list || []);
  } catch (err) {
    console.log(err);
    errSend(res, "获取用户列表失败");
  }
};

// 获取用户列表（支持分页）
const getUserListAsync = async (req, res) => {
  try {
    const userInfo = getUserInfo(req);
    const { username, name, role_id, page, pageSize } = req.query;

    // 分页参数处理
    const currentPage = parseInt(page) || 1;
    const currentPageSize = parseInt(pageSize) || 10;
    const offset = (currentPage - 1) * currentPageSize;

    // 构建查询条件
    let whereSql = `where u.del = 0`;

    // 普通用户只能查看自己
    if (userInfo && userInfo.role_id !== 1) {
      whereSql += ` and u.id = ${userInfo.id}`;
    }

    if (username) {
      whereSql += ` and u.username like '%${username}%'`;
    }
    if (name) {
      whereSql += ` and u.name like '%${name}%'`;
    }
    if (role_id) {
      whereSql += ` and u.role_id = ${role_id}`;
    }

    // 查询总记录数
    const countSql = `select count(*) as total from sys_user u ${whereSql}`;
    const countResult = await sqlOperate(countSql, res);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    // 查询当前页数据（关联角色表，获取 role_name）
    const selectSql = `select u.id, u.username, u.email, u.name, u.role_id, r.name as role_name, u.create_time, u.update_time 
      from sys_user u 
      left join sys_role r on u.role_id = r.id 
      ${whereSql} 
      order by u.create_time desc 
      limit ${currentPageSize} offset ${offset}`;
    const list = await sqlOperate(selectSql, res);

    // 返回分页数据
    successSend(res, {
      list: list || [],
      pagination: {
        page: currentPage,
        pageSize: currentPageSize,
        total: total,
        totalPages: Math.ceil(total / currentPageSize),
      },
    });
  } catch (err) {
    console.log(err);
    errSend(res, "获取用户列表失败");
  }
};

// 获取用户详情
const getUserDetailAsync = async (req, res) => {
  try {
    const userInfo = getUserInfo(req);
    const { id } = req.query;
    if (!id) {
      errSend(res, "用户 ID 不能为空");
      return;
    }

    // 权限验证
    if (userInfo && userInfo.role_id !== 1 && userInfo.id !== parseInt(id)) {
      return errSend(res, "无权查看此用户信息");
    }

    // 关联角色表，返回 role_name
    const selectSql = `select u.id, u.username, u.email, u.name, u.role_id, r.name as role_name, u.create_time, u.update_time 
      from sys_user u 
      left join sys_role r on u.role_id = r.id 
      where u.id = ${id} and u.del = 0`;
    const list = await sqlOperate(selectSql, res);
    if (!list || list.length == 0) {
      errSend(res, "用户不存在");
      return;
    }
    successSend(res, list[0]);
  } catch (err) {
    console.log(err);
    errSend(res, "获取用户详情失败");
  }
};

// 获取当前用户个人信息
const infoAsync = async (req, res) => {
  try {
    const userInfo = getUserInfo(req);
    if (!userInfo || !userInfo.id) {
      return errSend(res, "用户未登录或 token 无效");
    }

    // 关联角色表，返回 role_name
    const selectSql = `select u.id, u.username, u.email, u.name, u.role_id, r.name as role_name, u.create_time, u.update_time 
      from sys_user u 
      left join sys_role r on u.role_id = r.id 
      where u.id = ${userInfo.id} and u.del = 0`;
    const list = await sqlOperate(selectSql, res);
    if (!list || list.length == 0) {
      errSend(res, "用户不存在");
      return;
    }
    successSend(res, list[0]);
  } catch (err) {
    console.log(err);
    errSend(res, "获取用户个人信息失败");
  }
};

// 创建用户
const createUserAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.username) {
      errSend(res, "用户名不能为空");
      return;
    }
    if (!data.password) {
      errSend(res, "密码不能为空");
      return;
    }

    // 检查用户名是否已存在
    const checkSql = `select id from sys_user where username = '${data.username}' and del = 0`;
    const checkResult = await sqlOperate(checkSql, res);
    if (checkResult && checkResult.length > 0) {
      return errSend(res, "用户名已存在");
    }

    // 密码加密
    const hashedPassword = await hashPassword(data.password);

    const insertSql = `insert into sys_user (username, password, email, name, role_id) 
      values ('${data.username}', '${hashedPassword}', '${data.email || ""}', '${data.name || ""}', ${data.role_id || "NULL"})`;
    await sqlOperate(insertSql, res);
    successSend(res, { message: "创建成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "创建用户失败");
  }
};

// 更新用户
const updateUserAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.id) {
      errSend(res, "用户 ID 不能为空");
      return;
    }

    const userInfo = getUserInfo(req);
    if (!userInfo || !userInfo.id) {
      return errSend(res, "用户未登录或 token 无效");
    }

    // 权限验证：只能修改自己或管理员修改他人
    if (userInfo.role_id !== 1 && userInfo.id !== parseInt(data.id)) {
      return errSend(res, "无权修改此用户信息");
    }

    let updateSql = `update sys_user set update_time = CURRENT_TIMESTAMP`;
    if (data.email !== undefined) updateSql += `, email = '${data.email}'`;
    if (data.name !== undefined) updateSql += `, name = '${data.name}'`;
    if (data.role_id !== undefined && userInfo.role_id === 1) {
      updateSql += `, role_id = ${data.role_id}`;
    }
    if (data.password) {
      const hashedPassword = await hashPassword(data.password);
      updateSql += `, password = '${hashedPassword}'`;
    }
    updateSql += ` where id = ${data.id}`;
    await sqlOperate(updateSql, res);
    successSend(res, { message: "更新成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "更新用户失败");
  }
};

// 删除用户（逻辑删除）
const deleteUserAsync = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      errSend(res, "用户 ID 不能为空");
      return;
    }

    const userInfo = getUserInfo(req);
    if (!userInfo || !userInfo.id) {
      return errSend(res, "用户未登录或 token 无效");
    }

    // 权限验证：只有管理员可以删除
    if (userInfo.role_id !== 1) {
      return errSend(res, "无权删除用户");
    }

    // 不能删除自己
    if (parseInt(id) === userInfo.id) {
      return errSend(res, "不能删除自己");
    }

    const updateSql = `update sys_user set del = 1, update_time = CURRENT_TIMESTAMP where id = ${id}`;
    await sqlOperate(updateSql, res);
    successSend(res, { message: "删除成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "删除用户失败");
  }
};

module.exports = {
  getAllUsersForSelectorAsync,
  getUserListAsync,
  getUserDetailAsync,
  infoAsync,
  createUserAsync,
  updateUserAsync,
  deleteUserAsync,
  getUserInfo,
  hashPassword,
  verifyPassword,
};
