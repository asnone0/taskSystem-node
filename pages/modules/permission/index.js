const { Common } = require("../../common/publicOperate");
const {
  getPermissionListAsync,
  getPermissionTreeAsync,
  getPermissionDetailAsync,
  createPermissionAsync,
  updatePermissionAsync,
  deletePermissionAsync,
} = require("./function/basic");

const getPermissionList = new Common("/list", "get");
getPermissionList.handler = getPermissionListAsync;
getPermissionList.permission = "permission:list";

const getPermissionTree = new Common("/tree", "get");
getPermissionTree.handler = getPermissionTreeAsync;
getPermissionTree.permission = "permission:view";

const getPermissionDetail = new Common("/detail", "get");
getPermissionDetail.handler = getPermissionDetailAsync;
getPermissionDetail.permission = "permission:view";

const createPermission = new Common("/create", "post");
createPermission.handler = createPermissionAsync;
createPermission.permission = "permission:create";

const updatePermission = new Common("/update", "post");
updatePermission.handler = updatePermissionAsync;
updatePermission.permission = "permission:update";

const deletePermission = new Common("/delete", "post");
deletePermission.handler = deletePermissionAsync;
deletePermission.permission = "permission:delete";

module.exports = {
  getPermissionList,
  getPermissionTree,
  getPermissionDetail,
  createPermission,
  updatePermission,
  deletePermission,
};
