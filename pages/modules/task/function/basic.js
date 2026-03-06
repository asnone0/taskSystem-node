const {
  successSend,
  errSend,
  sqlOperate,
  successTotalSend,
} = require("../../../common/publicOperate");

const moment = require("moment");

// 转换 ISO 日期为 MySQL datetime 格式
const formatDateTime = (dateValue) => {
  if (!dateValue) return null;
  const formatted = moment(dateValue).format("YYYY-MM-DD HH:mm:ss");
  return moment(formatted, "YYYY-MM-DD HH:mm:ss", true).isValid()
    ? formatted
    : null;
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
    role: req.user.role,
  };
};

// 获取任务列表（支持分页）
const getTaskListAsync = async (req, res) => {
  try {
    const userInfo = getUserInfo(req);
    const { status, team_id, order_id, leader_id, page, pageSize } = req.query;

    const currentPage = parseInt(page) || 1;
    const currentPageSize = parseInt(pageSize) || 10;
    const offset = (currentPage - 1) * currentPageSize;

    let whereSql = `where t.del = 0`;

    if (userInfo && userInfo.role_id !== 0 && userInfo.role_id !== 1) {
      whereSql += ` and (t.creator_id = ${userInfo.id} OR t.leader_id = ${userInfo.id})`;
    }

    if (status !== undefined) {
      whereSql += ` and t.status = ${status}`;
    }
    if (team_id) {
      whereSql += ` and t.team_id = ${team_id}`;
    }
    if (order_id) {
      whereSql += ` and t.order_id = ${order_id}`;
    }
    if (leader_id) {
      whereSql += ` and t.leader_id = ${leader_id}`;
    }

    const countSql = `select count(*) as total from biz_task t ${whereSql}`;
    const countResult = await sqlOperate(countSql, res);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    const selectSql = `select t.*, o.name as order_name from biz_task t left join biz_order o on t.order_id = o.id ${whereSql} order by t.create_time desc limit ${currentPageSize} offset ${offset}`;
    const list = await sqlOperate(selectSql, res);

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
    errSend(res, "获取任务列表失败");
  }
};

// 获取任务详情（含提交记录）
const getTaskDetailAsync = async (req, res) => {
  try {
    const userInfo = getUserInfo(req);
    const { id } = req.query;
    if (!id) {
      errSend(res, "任务 ID 不能为空");
      return;
    }

    let selectSql = `select * from biz_task where id = ${id} and del = 0`;

    if (userInfo && userInfo.role_id !== 0 && userInfo.role_id !== 1) {
      selectSql += ` and (creator_id = ${userInfo.id} OR leader_id = ${userInfo.id})`;
    }

    const list = await sqlOperate(selectSql, res);
    if (!list || list.length == 0) {
      errSend(res, "任务不存在");
      return;
    }
    const task = list[0];

    // 获取提交记录
    const submissionSql = `select * from biz_task_submission where task_id = ${id} and del = 0 order by create_time desc`;
    const submissions = await sqlOperate(submissionSql, res);
    task.submissions = submissions || [];

    successSend(res, task);
  } catch (err) {
    console.log(err);
    errSend(res, "获取任务详情失败");
  }
};

// 创建任务
const createTaskAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.title) {
      errSend(res, "任务标题不能为空");
      return;
    }

    const userInfo = getUserInfo(req);
    if (!userInfo || !userInfo.id) {
      errSend(res, "用户未登录或 token 无效");
      return;
    }

    const creator_id = userInfo.id;
    const creator_name = userInfo.username;
    const status = parseInt(data.status) || 0;
    const deadline = data.deadline ? formatDateTime(data.deadline) : null;

    const insertSql = `insert into biz_task (title, description, creator_id, creator_name, leader_id, team_id, order_id, deadline, status, review_status) 
      values ('${data.title}', '${data.description || ""}', ${creator_id}, '${creator_name}', ${data.leader_id || "NULL"}, ${data.team_id || "NULL"}, ${data.order_id || "NULL"}, ${deadline ? `'${deadline}'` : "NULL"}, ${status}, 0)`;
    
    await sqlOperate(insertSql, res);
    successSend(res, { message: "创建成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "创建任务失败");
  }
};

// 更新任务
const updateTaskAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.id) {
      errSend(res, "任务 ID 不能为空");
      return;
    }

    const userInfo = getUserInfo(req);
    if (!userInfo || !userInfo.id) {
      errSend(res, "用户未登录或 token 无效");
      return;
    }

    if (userInfo.role_id !== 0 && userInfo.role_id !== 1) {
      const checkSql = `select creator_id from biz_task where id = ${data.id} and del = 0`;
      const taskList = await sqlOperate(checkSql, res);
      if (
        !taskList ||
        taskList.length === 0 ||
        taskList[0].creator_id !== userInfo.id
      ) {
        return errSend(res, "无权修改此任务");
      }
    }

    let updateSql = `update biz_task set update_time = CURRENT_TIMESTAMP`;
    if (data.title) updateSql += `, title = '${data.title}'`;
    if (data.description !== undefined)
      updateSql += `, description = '${data.description}'`;
    if (data.leader_id !== undefined)
      updateSql += `, leader_id = ${data.leader_id}`;
    if (data.team_id !== undefined) updateSql += `, team_id = ${data.team_id}`;
    if (data.status !== undefined) updateSql += `, status = ${data.status}`;
    if (data.deadline) {
      const deadline = formatDateTime(data.deadline);
      if (deadline) {
        updateSql += `, deadline = '${deadline}'`;
      }
    }
    updateSql += ` where id = ${data.id}`;
    await sqlOperate(updateSql, res);
    successSend(res, { message: "更新成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "更新任务失败");
  }
};

// 提交任务（新增）
const submitTaskAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.task_id) {
      errSend(res, "任务 ID 不能为空");
      return;
    }

    const userInfo = getUserInfo(req);
    if (!userInfo || !userInfo.id) {
      errSend(res, "用户未登录或 token 无效");
      return;
    }

    // 检查任务是否存在
    const taskSql = `select * from biz_task where id = ${data.task_id} and del = 0`;
    const taskList = await sqlOperate(taskSql, res);
    if (!taskList || taskList.length === 0) {
      return errSend(res, "任务不存在");
    }
    const task = taskList[0];

    // 验证提交人是否为任务负责人或创建者
    if (task.leader_id !== userInfo.id && task.creator_id !== userInfo.id) {
      if (userInfo.role_id !== 0 && userInfo.role_id !== 1) {
        return errSend(res, "无权提交此任务");
      }
    }

    // 处理附件
    let attachmentsValue = "NULL";
    if (data.attachments && Array.isArray(data.attachments) && data.attachments.length > 0) {
      attachmentsValue = `'${JSON.stringify(data.attachments)}'`;
    }

    // 插入提交记录
    const insertSql = `insert into biz_task_submission (
      task_id, submitter_id, submitter_name, content, attachments, status
    ) values (
      ${data.task_id}, ${userInfo.id}, '${userInfo.username}', '${data.content || ""}', ${attachmentsValue}, 0
    )`;
    
    await sqlOperate(insertSql, res);

    // 更新任务状态为待审核
    const updateTaskSql = `update biz_task set review_status = 1, last_submit_time = CURRENT_TIMESTAMP, update_time = CURRENT_TIMESTAMP where id = ${data.task_id}`;
    await sqlOperate(updateTaskSql, res);

    successSend(res, { message: "提交成功，等待审核" });
  } catch (err) {
    console.log(err);
    errSend(res, "提交任务失败");
  }
};

// 审核任务（新增）
const reviewTaskAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.task_id || data.status === undefined) {
      errSend(res, "任务 ID 和审核状态不能为空");
      return;
    }

    const userInfo = getUserInfo(req);
    if (!userInfo || !userInfo.id) {
      errSend(res, "用户未登录或 token 无效");
      return;
    }

    // 获取任务信息
    const taskSql = `select t.*, tm.leader_id as team_leader_id from biz_task t 
      left join sys_team tm on t.team_id = tm.id 
      where t.id = ${data.task_id} and t.del = 0`;
    const taskList = await sqlOperate(taskSql, res);
    if (!taskList || taskList.length === 0) {
      return errSend(res, "任务不存在");
    }
    const task = taskList[0];

    // 验证审核人权限（团队负责人或管理员）
    if (userInfo.role_id !== 0 && userInfo.role_id !== 1) {
      if (task.team_leader_id !== userInfo.id) {
        return errSend(res, "无权审核此任务");
      }
    }

    // 获取最新的待审核提交记录
    const submissionSql = `select * from biz_task_submission where task_id = ${data.task_id} and status = 0 and del = 0 order by create_time desc limit 1`;
    const submissionList = await sqlOperate(submissionSql, res);
    if (!submissionList || submissionList.length === 0) {
      return errSend(res, "没有待审核的提交记录");
    }
    const submission = submissionList[0];

    // 更新提交记录审核状态
    const reviewStatus = parseInt(data.status); // 1-通过，2-驳回
    const updateSubmissionSql = `update biz_task_submission set 
      status = ${reviewStatus}, 
      reviewer_id = ${userInfo.id}, 
      reviewer_name = '${userInfo.username}', 
      review_comment = '${data.comment || ""}', 
      review_time = CURRENT_TIMESTAMP 
      where id = ${submission.id}`;
    await sqlOperate(updateSubmissionSql, res);

    // 更新任务审核状态
    let taskReviewStatus = reviewStatus === 1 ? 2 : 3;
    const updateTaskSql = `update biz_task set review_status = ${taskReviewStatus}, update_time = CURRENT_TIMESTAMP where id = ${data.task_id}`;
    await sqlOperate(updateTaskSql, res);

    // 如果审核通过，更新关联商单状态为待提交
    if (reviewStatus === 1 && task.order_id) {
      // 检查该商单下是否所有任务都已通过审核
      const allTaskSql = `select count(*) as total from biz_task where order_id = ${task.order_id} and del = 0`;
      const passedTaskSql = `select count(*) as total from biz_task where order_id = ${task.order_id} and review_status = 2 and del = 0`;
      
      const allResult = await sqlOperate(allTaskSql, res);
      const passedResult = await sqlOperate(passedTaskSql, res);
      
      if (allResult[0].total === passedResult[0].total) {
        const updateOrderSql = `update biz_order set status = 6, update_time = CURRENT_TIMESTAMP where id = ${task.order_id}`;
        await sqlOperate(updateOrderSql, res);
      }
    }

    successSend(res, { message: reviewStatus === 1 ? "审核通过" : "已驳回" });
  } catch (err) {
    console.log(err);
    errSend(res, "审核任务失败");
  }
};

// 获取提交记录列表（新增）
const getSubmissionListAsync = async (req, res) => {
  try {
    const { task_id, status, page, pageSize } = req.query;
    
    if (!task_id) {
      errSend(res, "任务 ID 不能为空");
      return;
    }

    const currentPage = parseInt(page) || 1;
    const currentPageSize = parseInt(pageSize) || 10;
    const offset = (currentPage - 1) * currentPageSize;

    let whereSql = `where task_id = ${task_id} and del = 0`;
    
    if (status !== undefined) {
      whereSql += ` and status = ${status}`;
    }

    const countSql = `select count(*) as total from biz_task_submission ${whereSql}`;
    const countResult = await sqlOperate(countSql, res);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    const selectSql = `select * from biz_task_submission ${whereSql} order by create_time desc limit ${currentPageSize} offset ${offset}`;
    const list = await sqlOperate(selectSql, res);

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
    errSend(res, "获取提交记录失败");
  }
};

// 删除任务
const deleteTaskAsync = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      errSend(res, "任务 ID 不能为空");
      return;
    }

    const userInfo = getUserInfo(req);
    if (!userInfo || !userInfo.id) {
      errSend(res, "用户未登录或 token 无效");
      return;
    }

    if (userInfo.role_id !== 0 && userInfo.role_id !== 1) {
      const checkSql = `select creator_id from biz_task where id = ${id} and del = 0`;
      const taskList = await sqlOperate(checkSql, res);
      if (
        !taskList ||
        taskList.length === 0 ||
        taskList[0].creator_id !== userInfo.id
      ) {
        return errSend(res, "无权删除此任务");
      }
    }

    const updateSql = `update biz_task set del = 1, update_time = CURRENT_TIMESTAMP where id = ${id}`;
    await sqlOperate(updateSql, res);
    successSend(res, { message: "删除成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "删除任务失败");
  }
};

module.exports = {
  getTaskListAsync,
  getTaskDetailAsync,
  createTaskAsync,
  updateTaskAsync,
  submitTaskAsync,
  reviewTaskAsync,
  getSubmissionListAsync,
  deleteTaskAsync,
  getUserInfo,
};