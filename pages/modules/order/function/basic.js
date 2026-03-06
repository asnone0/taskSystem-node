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

// 获取全部商单（用于前端选择器）
const getAllOrdersAsync = async (req, res) => {
  try {
    const { keyword } = req.query;

    let whereSql = `where del = 0`;

    // 支持按商单名称或甲方名称搜索
    if (keyword) {
      whereSql += ` and (name like '%${keyword}%' or client_name like '%${keyword}%')`;
    }

    const selectSql = `select id, name, client_name, status, leader_id from biz_order ${whereSql} order by create_time desc`;
    const list = await sqlOperate(selectSql, res);

    successSend(res, list || []);
  } catch (err) {
    console.log(err);
    errSend(res, "获取商单列表失败");
  }
};

// 获取商单列表（支持分页）
const getOrderListAsync = async (req, res) => {
  try {
    const { status, leader_id, page, pageSize } = req.query;

    // 分页参数处理
    const currentPage = parseInt(page) || 1;
    const currentPageSize = parseInt(pageSize) || 10;
    const offset = (currentPage - 1) * currentPageSize;

    // 构建查询条件
    let whereSql = `where del = 0`;

    if (status !== undefined) {
      whereSql += ` and status = ${status}`;
    }
    if (leader_id) {
      whereSql += ` and leader_id = ${leader_id}`;
    }

    // 查询总记录数
    const countSql = `select count(*) as total from biz_order ${whereSql}`;
    const countResult = await sqlOperate(countSql, res);
    const total = countResult && countResult[0] ? countResult[0].total : 0;

    // 查询当前页数据
    const selectSql = `select * from biz_order ${whereSql} order by create_time desc limit ${currentPageSize} offset ${offset}`;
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
    errSend(res, "获取商单列表失败");
  }
};

// 获取商单详情
const getOrderDetailAsync = async (req, res) => {
  try {
    const { id } = req.query;
    if (!id) {
      errSend(res, "商单 ID 不能为空");
      return;
    }
    const selectSql = `select * from biz_order where id = ${id} and del = 0`;
    const list = await sqlOperate(selectSql, res);
    if (!list || list.length == 0) {
      errSend(res, "商单不存在");
      return;
    }
    successSend(res, list[0]);
  } catch (err) {
    console.log(err);
    errSend(res, "获取商单详情失败");
  }
};

// 创建商单
const createOrderAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.name) {
      errSend(res, "商单名称不能为空");
      return;
    }

    // 处理 images 字段 - JSON 数组
    let imagesValue = "NULL";
    if (data.images && Array.isArray(data.images) && data.images.length > 0) {
      imagesValue = `'${JSON.stringify(data.images)}'`;
    }

    // 处理 delivery_nodes 字段 - 字符串或数组
    let deliveryNodesValue = "NULL";
    if (data.delivery_nodes) {
      const deliveryNodesStr = typeof data.delivery_nodes === "string" 
        ? data.delivery_nodes 
        : JSON.stringify(data.delivery_nodes);
      deliveryNodesValue = `'${deliveryNodesStr}'`;
    }

    // 处理 deadline 日期
    const deadline = data.deadline ? formatDateTime(data.deadline) : null;
    const deadlineValue = deadline ? `'${deadline}'` : "NULL";

    // 处理数值字段
    const leaderId = data.leader_id !== undefined ? data.leader_id : "NULL";
    const prepaidAmount = data.prepaid_amount !== undefined ? data.prepaid_amount : 0;
    const totalAmount = data.total_amount !== undefined ? data.total_amount : 0;
    const status = data.status !== undefined ? data.status : 0;

    // 处理字符串字段
    const clientName = data.client_name || "";
    const description = data.description || "";

    const insertSql = `insert into biz_order (
      name, leader_id, client_name, prepaid_amount, total_amount, 
      description, images, delivery_nodes, deadline, status
    ) values (
      '${data.name}', ${leaderId}, '${clientName}', ${prepaidAmount}, ${totalAmount}, 
      '${description}', ${imagesValue}, ${deliveryNodesValue}, ${deadlineValue}, ${status}
    )`;
    
    await sqlOperate(insertSql, res);
    successSend(res, { message: "创建成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "创建商单失败");
  }
};

// 更新商单
const updateOrderAsync = async (req, res) => {
  try {
    const data = req.body;
    if (!data.id) {
      errSend(res, "商单 ID 不能为空");
      return;
    }

    // 检查商单是否存在
    const checkSql = `select id from biz_order where id = ${data.id} and del = 0`;
    const checkResult = await sqlOperate(checkSql, res);
    if (!checkResult || checkResult.length === 0) {
      return errSend(res, "商单不存在");
    }

    let updateSql = `update biz_order set update_time = CURRENT_TIMESTAMP`;

    // 字符串字段
    if (data.name !== undefined) updateSql += `, name = '${data.name}'`;
    if (data.client_name !== undefined) updateSql += `, client_name = '${data.client_name}'`;
    if (data.description !== undefined) updateSql += `, description = '${data.description}'`;

    // 数值字段
    if (data.leader_id !== undefined) {
      updateSql += `, leader_id = ${data.leader_id !== null ? data.leader_id : "NULL"}`;
    }
    if (data.prepaid_amount !== undefined) updateSql += `, prepaid_amount = ${data.prepaid_amount}`;
    if (data.total_amount !== undefined) updateSql += `, total_amount = ${data.total_amount}`;
    if (data.status !== undefined) updateSql += `, status = ${data.status}`;

    // 日期字段
    if (data.deadline !== undefined) {
      const deadline = data.deadline ? formatDateTime(data.deadline) : null;
      if (deadline) {
        updateSql += `, deadline = '${deadline}'`;
      } else {
        updateSql += `, deadline = NULL`;
      }
    }

    // JSON 数组字段
    if (data.images !== undefined) {
      if (data.images && Array.isArray(data.images) && data.images.length > 0) {
        updateSql += `, images = '${JSON.stringify(data.images)}'`;
      } else {
        updateSql += `, images = NULL`;
      }
    }

    // 交付节点字段
    if (data.delivery_nodes !== undefined) {
      if (data.delivery_nodes) {
        const deliveryNodesStr = typeof data.delivery_nodes === "string" 
          ? data.delivery_nodes 
          : JSON.stringify(data.delivery_nodes);
        updateSql += `, delivery_nodes = '${deliveryNodesStr}'`;
      } else {
        updateSql += `, delivery_nodes = NULL`;
      }
    }

    updateSql += ` where id = ${data.id}`;

    await sqlOperate(updateSql, res);
    successSend(res, { message: "更新成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "更新商单失败");
  }
};

// 删除商单（逻辑删除）
const deleteOrderAsync = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      errSend(res, "商单 ID 不能为空");
      return;
    }
    const updateSql = `update biz_order set del = 1, update_time = CURRENT_TIMESTAMP where id = ${id}`;
    await sqlOperate(updateSql, res);
    successSend(res, { message: "删除成功" });
  } catch (err) {
    console.log(err);
    errSend(res, "删除商单失败");
  }
};

module.exports = {
  getAllOrdersAsync,
  getOrderListAsync,
  getOrderDetailAsync,
  createOrderAsync,
  updateOrderAsync,
  deleteOrderAsync,
};