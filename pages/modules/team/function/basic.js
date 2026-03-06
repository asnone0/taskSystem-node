const {
  successSend,
  errSend,
  sqlOperate,
  successTotalSend,
} = require("../../../common/publicOperate");

// 获取团队列表
const getTeamListAsync = async (req, res) => {
  try {
    const selectSql = `select * from sys_team where del = 0`;
    const list = await sqlOperate(selectSql, res);
    successSend(res, list || []);
  } catch (err) {
    console.log(err);
    errSend(res, "获取团队列表失败");
  }
};

// 获取团队详情（含成员）
const getTeamDetailAsync = async (req, res) => {
  try {
    const { id } = req.query;
    if (!id) {
      errSend(res, "团队 ID 不能为空");
      return;
    }
    const selectSql = `select * from sys_team where id = ${id} and del = 0`;
    const list = await sqlOperate(selectSql, res);
    if (!list || list.length == 0) {
      errSend(res, "团队不存在");
      return;
    }
    const team = list[0];
    // 获取团队成员
    const memberSql = `select u.id, u.username, u.name, u.email, m.join_time 
      from sys_team_member m 
      left join sys_user u on m.user_id = u.id 
      where m.team_id = ${id} and m.del = 0 and u.del = 0`;
    const members = await sqlOperate(memberSql, res);
    team.members = members || [];
    successSend(res, team);
  } catch (err) {
    console.log(err);
    errSend(res, "获取团队详情失败");
  }
};

// 创建团队
const createTeamAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.name) {
      errSend(res, "团队名称不能为空");
      return;
    }
    const insertSql = `insert into sys_team (name, leader_id, description) values ('${data.name}', ${data.leader_id || "NULL"}, '${data.description || ""}')`;
    await sqlOperate(insertSql, res);
    successSend(res, { message: "创建成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "创建团队失败");
  }
};

// 更新团队
const updateTeamAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.id) {
      errSend(res, "团队 ID 不能为空");
      return;
    }

    // 检查团队是否存在
    const checkSql = `select id from sys_team where id = ${data.id} and del = 0`;
    const checkResult = await sqlOperate(checkSql, res);
    if (!checkResult || checkResult.length === 0) {
      return errSend(res, "团队不存在");
    }

    let updateSql = `update sys_team set update_time = CURRENT_TIMESTAMP`;

    if (data.name !== undefined) updateSql += `, name = '${data.name}'`;
    if (data.leader_id !== undefined)
      updateSql += `, leader_id = ${data.leader_id || "NULL"}`;
    if (data.description !== undefined)
      updateSql += `, description = '${data.description}'`;

    updateSql += ` where id = ${data.id}`;

    await sqlOperate(updateSql, res);
    successSend(res, { message: "更新成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "更新团队失败");
  }
};

// 添加团队成员
const addTeamMemberAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.team_id || !data.user_id) {
      errSend(res, "团队 ID 和用户 ID 不能为空");
      return;
    }
    const insertSql = `insert into sys_team_member (team_id, user_id) values (${data.team_id}, ${data.user_id})`;
    await sqlOperate(insertSql, res);
    successSend(res, { message: "添加成员成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "添加成员失败");
  }
};

// 移除团队成员
const removeTeamMemberAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.team_id || !data.user_id) {
      errSend(res, "团队 ID 和用户 ID 不能为空");
      return;
    }
    const updateSql = `update sys_team_member set del = 1 where team_id = ${data.team_id} and user_id = ${data.user_id}`;
    await sqlOperate(updateSql, res);
    successSend(res, { message: "移除成员成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "移除成员失败");
  }
};

// 删除团队（逻辑删除）
const deleteTeamAsync = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      errSend(res, "团队 ID 不能为空");
      return;
    }
    const updateSql = `update sys_team set del = 1, update_time = CURRENT_TIMESTAMP where id = ${id}`;
    await sqlOperate(updateSql, res);
    successSend(res, { message: "删除成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "删除团队失败");
  }
};

module.exports = {
  getTeamListAsync,
  getTeamDetailAsync,
  createTeamAsync,
  updateTeamAsync,
  addTeamMemberAsync,
  removeTeamMemberAsync,
  deleteTeamAsync,
};
