const { Common } = require("../../common/publicOperate");
const {
  getTaskListAsync,
  getTaskDetailAsync,
  createTaskAsync,
  updateTaskAsync,
  submitTaskAsync,
  reviewTaskAsync,
  getSubmissionListAsync,
  deleteTaskAsync,
} = require("./function/basic");

const getTaskList = new Common("/list", "get");
getTaskList.handler = getTaskListAsync;
getTaskList.permission = "task:list";

const getTaskDetail = new Common("/detail", "get");
getTaskDetail.handler = getTaskDetailAsync;
getTaskDetail.permission = "task:view";

const createTask = new Common("/create", "post");
createTask.handler = createTaskAsync;
createTask.permission = "task:create";

const updateTask = new Common("/update", "post");
updateTask.handler = updateTaskAsync;
updateTask.permission = "task:update";

// 提交任务
const submitTask = new Common("/submit", "post");
submitTask.handler = submitTaskAsync;
submitTask.permission = "task:submit";

// 审核任务
const reviewTask = new Common("/review", "post");
reviewTask.handler = reviewTaskAsync;
reviewTask.permission = "task:review";

// 获取提交记录
const getSubmissionList = new Common("/submission/list", "get");
getSubmissionList.handler = getSubmissionListAsync;
getSubmissionList.permission = "task:view";

const deleteTask = new Common("/delete", "post");
deleteTask.handler = deleteTaskAsync;
deleteTask.permission = "task:delete";

module.exports = {
  getTaskList,
  getTaskDetail,
  createTask,
  updateTask,
  submitTask,
  reviewTask,
  getSubmissionList,
  deleteTask,
};