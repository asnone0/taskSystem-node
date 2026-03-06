const {
  successSend,
  errSend,
  sqlOperate,
} = require("../../../common/publicOperate");

// 获取角色列表
const getRoleListAsync = async (req, res) => {
  try {
    const { name } = req.query;

    let whereSql = `where r.del = 0`;

    if (name) {
      whereSql += ` and r.name like '%${name}%'`;
    }

    // 查询角色列表
    const selectSql = `select r.id, r.name, r.permissions, r.create_time, r.update_time 
      from sys_role r ${whereSql} order by r.id asc`;

    const list = await sqlOperate(selectSql, res);

    // 解析 permissions JSON 并获取权限名称
    const resultList = await Promise.all(
      (list || []).map(async (item) => {
        // 获取该角色关联的权限名称列表
        const permSql = `select p.id, p.name, p.code 
        from sys_permission p 
        inner join sys_role_permission rp on p.id = rp.permission_id 
        where rp.role_id = ${item.id} and p.del = 0`;
        const permList = await sqlOperate(permSql, res);

        return {
          ...item,
          permissions: item.permissions ? JSON.parse(item.permissions) : {},
          permissionList: permList || [],
        };
      }),
    );

    successSend(res, resultList);
  } catch (err) {
    console.log(err);
    errSend(res, "获取角色列表失败");
  }
};

// 获取角色详情
const getRoleDetailAsync = async (req, res) => {
  try {
    const { id } = req.query;
    if (!id) {
      return errSend(res, "角色 ID 不能为空");
    }

    const selectSql = `select id, name, permissions, create_time, update_time 
      from sys_role where id = ${id} and del = 0`;

    const list = await sqlOperate(selectSql, res);
    if (!list || list.length === 0) {
      return errSend(res, "角色不存在");
    }

    const role = list[0];
    role.permissions = role.permissions ? JSON.parse(role.permissions) : {};

    // 获取该角色关联的权限名称列表
    const permSql = `select p.id, p.name, p.code, p.type, p.parent_id, p.path, p.icon, p.sort
      from sys_permission p 
      inner join sys_role_permission rp on p.id = rp.permission_id 
      where rp.role_id = ${id} and p.del = 0
      order by p.sort asc`;
    const permList = await sqlOperate(permSql, res);
    role.permissionList = permList || [];

    successSend(res, role);
  } catch (err) {
    console.log(err);
    errSend(res, "获取角色详情失败");
  }
};

// 获取角色关联的权限 ID 列表（含权限名称）
const getRolePermissionsAsync = async (req, res) => {
  try {
    const { id } = req.query;
    if (!id) {
      return errSend(res, "角色 ID 不能为空");
    }

    // 查询权限 ID 和名称
    const selectSql = `select p.id, p.name, p.code, p.type 
      from sys_permission p 
      inner join sys_role_permission rp on p.id = rp.permission_id 
      where rp.role_id = ${id} and p.del = 0`;
    const list = await sqlOperate(selectSql, res);

    successSend(res, list || []);
  } catch (err) {
    console.log(err);
    errSend(res, "获取角色权限失败");
  }
};

// 创建角色
const createRoleAsync = async (req, res) => {
  try {
    const data = req.body;

    if (!data.name) {
      return errSend(res, "角色名称不能为空");
    }

    // 检查角色名称是否已存在
    const checkSql = `select id from sys_role where name = '${data.name}' and del = 0`;
    const checkResult = await sqlOperate(checkSql, res);
    if (checkResult && checkResult.length > 0) {
      return errSend(res, "角色名称已存在");
    }

    // 处理权限数据
    const permissionsJson = data.permissions
      ? JSON.stringify(data.permissions)
      : "{}";

    const insertSql = `insert into sys_role (name, permissions,description) values ('${data.name}', '${permissionsJson}','${data.description || ""}')`;
    const result = await sqlOperate(insertSql, res);

    const roleId = result.insertId;

    // 关联权限
    if (data.permission_ids && Array.isArray(data.permission_ids)) {
      await saveRolePermissions(roleId, data.permission_ids);
    }

    successSend(res, { message: "创建成功", id: roleId });
  } catch (err) {
    console.log(err);
    errSend(res, "创建角色失败");
  }
};

// 保存角色权限关联
const saveRolePermissions = async (roleId, permissionIds) => {
  // 先删除旧关联
  await sqlOperate(`delete from sys_role_permission where role_id = ${roleId}`);

  // 插入新关联
  if (permissionIds && permissionIds.length > 0) {
    const values = permissionIds.map((id) => `(${roleId}, ${id})`).join(",");
    await sqlOperate(
      `insert into sys_role_permission (role_id, permission_id) values ${values}`,
    );
  }
};

// 更新角色
const updateRoleAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.id) {
      return errSend(res, "角色 ID 不能为空");
    }

    let updateSql = `update sys_role set update_time = CURRENT_TIMESTAMP`;

    if (data.name !== undefined) updateSql += `, name = '${data.name}'`;
    if (data.permissions !== undefined) {
      const permissionsJson = JSON.stringify(data.permissions);
      updateSql += `, permissions = '${permissionsJson}'`;
    }

    updateSql += ` where id = ${data.id}`;

    await sqlOperate(updateSql, res);

    // 更新权限关联
    if (data.permission_ids !== undefined) {
      await saveRolePermissions(data.id, data.permission_ids);
    }

    successSend(res, { message: "更新成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "更新角色失败");
  }
};

// 分配权限给角色
const assignPermissionsAsync = async (req, res) => {
  try {
    const { role_id, permission_ids } = req.body;

    if (!role_id) {
      return errSend(res, "角色 ID 不能为空");
    }

    if (!permission_ids || !Array.isArray(permission_ids)) {
      return errSend(res, "权限 ID 列表不能为空");
    }

    await saveRolePermissions(role_id, permission_ids);
    successSend(res, { message: "分配成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "分配权限失败");
  }
};

// 删除角色（逻辑删除）
const deleteRoleAsync = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return errSend(res, "角色 ID 不能为空");
    }

    // 检查是否有用户使用该角色
    const checkUserSql = `select id from sys_user where role_id = ${id} and del = 0`;
    const users = await sqlOperate(checkUserSql, res);
    if (users && users.length > 0) {
      return errSend(res, "有用户正在使用此角色，无法删除");
    }

    const updateSql = `update sys_role set del = 1, update_time = CURRENT_TIMESTAMP where id = ${id}`;
    await sqlOperate(updateSql, res);

    // 删除权限关联
    await sqlOperate(`delete from sys_role_permission where role_id = ${id}`);

    successSend(res, { message: "删除成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "删除角色失败");
  }
};

module.exports = {
  getRoleListAsync,
  getRoleDetailAsync,
  getRolePermissionsAsync,
  createRoleAsync,
  updateRoleAsync,
  assignPermissionsAsync,
  deleteRoleAsync,
};
