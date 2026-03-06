const { Common } = require("../../common/publicOperate");
const {
  getAllUsersForSelectorAsync,
  getUserListAsync,
  getUserDetailAsync,
  infoAsync,
  createUserAsync,
  updateUserAsync,
  deleteUserAsync,
} = require("./function/basic");

// 获取全部用户（用于前端选择器）
const getAllUsersForSelector = new Common("/all", "get");
getAllUsersForSelector.handler = getAllUsersForSelectorAsync;
getAllUsersForSelector.permission = "user:list";

const getUserList = new Common("/list", "get");
getUserList.handler = getUserListAsync;
getUserList.permission = "user:list";

const getUserDetail = new Common("/detail", "get");
getUserDetail.handler = getUserDetailAsync;
getUserDetail.permission = "user:view";

const info = new Common("/info", "get");
info.handler = infoAsync;
// 获取当前用户信息不需要额外权限，登录即可

const createUser = new Common("/create", "post");
createUser.handler = createUserAsync;
createUser.permission = "user:create";

const updateUser = new Common("/update", "post");
updateUser.handler = updateUserAsync;
updateUser.permission = "user:update";

const deleteUser = new Common("/delete", "post");
deleteUser.handler = deleteUserAsync;
deleteUser.permission = "user:delete";

module.exports = {
  getAllUsersForSelector,
  getUserList,
  getUserDetail,
  info,
  createUser,
  updateUser,
  deleteUser,
};
