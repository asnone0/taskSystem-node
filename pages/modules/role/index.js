const { Common } = require("../../common/publicOperate");
const {
  getRoleListAsync,
  getRoleDetailAsync,
  getRolePermissionsAsync,
  createRoleAsync,
  updateRoleAsync,
  assignPermissionsAsync,
  deleteRoleAsync,
} = require("./function/basic");

const getRoleList = new Common("/list", "get");
getRoleList.handler = getRoleListAsync;
getRoleList.permission = "role:list";

const getRoleDetail = new Common("/detail", "get");
getRoleDetail.handler = getRoleDetailAsync;
getRoleDetail.permission = "role:view";

const getRolePermissions = new Common("/permissions", "get");
getRolePermissions.handler = getRolePermissionsAsync;
getRolePermissions.permission = "role:view";

const createRole = new Common("/create", "post");
createRole.handler = createRoleAsync;
createRole.permission = "role:create";

const updateRole = new Common("/update", "post");
updateRole.handler = updateRoleAsync;
updateRole.permission = "role:update";

const assignPermissions = new Common("/assign", "post");
assignPermissions.handler = assignPermissionsAsync;
assignPermissions.permission = "role:assign";

const deleteRole = new Common("/delete", "post");
deleteRole.handler = deleteRoleAsync;
deleteRole.permission = "role:delete";

module.exports = {
  getRoleList,
  getRoleDetail,
  getRolePermissions,
  createRole,
  updateRole,
  assignPermissions,
  deleteRole,
};
