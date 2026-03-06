const {
  successSend,
  errSend,
  sqlOperate,
} = require("../../../common/publicOperate");

// 获取权限列表（支持树形结构）
const getPermissionListAsync = async (req, res) => {
  try {
    const { type, parent_id } = req.query;
    
    let whereSql = `where del = 0`;
    
    if (type) {
      whereSql += ` and type = ${parseInt(type)}`;
    }
    
    if (parent_id !== undefined) {
      whereSql += ` and parent_id = ${parseInt(parent_id)}`;
    }
    
    const selectSql = `select id, name, code, type, parent_id, path, icon, sort, create_time 
      from sys_permission ${whereSql} order by sort asc, id asc`;
    
    const list = await sqlOperate(selectSql, res);
    successSend(res, list || []);
  } catch (err) {
    console.log(err);
    errSend(res, "获取权限列表失败");
  }
};

// 获取权限树（用于前端菜单渲染）
const getPermissionTreeAsync = async (req, res) => {
  try {
    const selectSql = `select id, name, code, type, parent_id, path, icon, sort 
      from sys_permission where del = 0 order by sort asc, id asc`;
    
    const list = await sqlOperate(selectSql, res);
    
    // 构建树形结构
    const tree = buildPermissionTree(list || [], 0);
    successSend(res, tree);
  } catch (err) {
    console.log(err);
    errSend(res, "获取权限树失败");
  }
};

// 构建树形结构辅助函数
const buildPermissionTree = (list, parentId) => {
  const result = [];
  for (const item of list) {
    if (item.parent_id === parentId) {
      const node = {
        ...item,
        children: buildPermissionTree(list, item.id)
      };
      result.push(node);
    }
  }
  return result;
};

// 获取权限详情
const getPermissionDetailAsync = async (req, res) => {
  try {
    const { id } = req.query;
    if (!id) {
      return errSend(res, "权限 ID 不能为空");
    }
    
    const selectSql = `select id, name, code, type, parent_id, path, icon, sort, create_time 
      from sys_permission where id = ${id} and del = 0`;
    
    const list = await sqlOperate(selectSql, res);
    if (!list || list.length === 0) {
      return errSend(res, "权限不存在");
    }
    
    successSend(res, list[0]);
  } catch (err) {
    console.log(err);
    errSend(res, "获取权限详情失败");
  }
};

// 创建权限
const createPermissionAsync = async (req, res) => {
  try {
    const data = req.body;
    
    if (!data.name || !data.code) {
      return errSend(res, "权限名称和标识不能为空");
    }
    
    // 检查权限标识是否已存在
    const checkSql = `select id from sys_permission where code = '${data.code}' and del = 0`;
    const checkResult = await sqlOperate(checkSql, res);
    if (checkResult && checkResult.length > 0) {
      return errSend(res, "权限标识已存在");
    }
    
    const insertSql = `insert into sys_permission (name, code, type, parent_id, path, icon, sort) 
      values ('${data.name}', '${data.code}', ${data.type || 1}, ${data.parent_id || 0}, 
              '${data.path || ""}', '${data.icon || ""}', ${data.sort || 0})`;
    
    await sqlOperate(insertSql, res);
    successSend(res, { message: "创建成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "创建权限失败");
  }
};

// 更新权限
const updatePermissionAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.id) {
      return errSend(res, "权限 ID 不能为空");
    }
    
    let updateSql = `update sys_permission set update_time = CURRENT_TIMESTAMP`;
    
    if (data.name !== undefined) updateSql += `, name = '${data.name}'`;
    if (data.code !== undefined) updateSql += `, code = '${data.code}'`;
    if (data.type !== undefined) updateSql += `, type = ${data.type}`;
    if (data.parent_id !== undefined) updateSql += `, parent_id = ${data.parent_id}`;
    if (data.path !== undefined) updateSql += `, path = '${data.path}'`;
    if (data.icon !== undefined) updateSql += `, icon = '${data.icon}'`;
    if (data.sort !== undefined) updateSql += `, sort = ${data.sort}`;
    
    updateSql += ` where id = ${data.id}`;
    
    await sqlOperate(updateSql, res);
    successSend(res, { message: "更新成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "更新权限失败");
  }
};

// 删除权限（逻辑删除）
const deletePermissionAsync = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return errSend(res, "权限 ID 不能为空");
    }
    
    // 检查是否有子权限
    const checkChildrenSql = `select id from sys_permission where parent_id = ${id} and del = 0`;
    const children = await sqlOperate(checkChildrenSql, res);
    if (children && children.length > 0) {
      return errSend(res, "存在子权限，无法删除");
    }
    
    const updateSql = `update sys_permission set del = 1, update_time = CURRENT_TIMESTAMP where id = ${id}`;
    await sqlOperate(updateSql, res);
    successSend(res, { message: "删除成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "删除权限失败");
  }
};

module.exports = {
  getPermissionListAsync,
  getPermissionTreeAsync,
  getPermissionDetailAsync,
  createPermissionAsync,
  updatePermissionAsync,
  deletePermissionAsync,
};