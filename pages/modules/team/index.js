const { Common } = require("../../common/publicOperate");
const {
  getTeamListAsync,
  getTeamDetailAsync,
  createTeamAsync,
  updateTeamAsync,
  addTeamMemberAsync,
  removeTeamMemberAsync,
  deleteTeamAsync,
} = require("./function/basic");

const getTeamList = new Common("/list", "get");
getTeamList.handler = getTeamListAsync;
getTeamList.permission = "team:list";

const getTeamDetail = new Common("/detail", "get");
getTeamDetail.handler = getTeamDetailAsync;
getTeamDetail.permission = "team:view";

const createTeam = new Common("/create", "post");
createTeam.handler = createTeamAsync;
createTeam.permission = "team:create";

const updateTeam = new Common("/update", "post");
updateTeam.handler = updateTeamAsync;
updateTeam.permission = "team:update";

const addMember = new Common("/member/add", "post");
addMember.handler = addTeamMemberAsync;
addMember.permission = "team:manage";

const removeMember = new Common("/member/remove", "post");
removeMember.handler = removeTeamMemberAsync;
removeMember.permission = "team:manage";

const deleteTeam = new Common("/delete", "post");
deleteTeam.handler = deleteTeamAsync;
deleteTeam.permission = "team:delete";

module.exports = {
  getTeamList,
  getTeamDetail,
  createTeam,
  updateTeam,
  addMember,
  removeMember,
  deleteTeam,
};
