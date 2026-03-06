const { Common } = require("../../common/publicOperate");
const {
  getAllOrdersAsync,
  getOrderListAsync,
  getOrderDetailAsync,
  createOrderAsync,
  updateOrderAsync,
  deleteOrderAsync,
} = require("./function/basic");

// 获取全部商单（用于前端选择器）
const getAllOrders = new Common("/all", "get");
getAllOrders.handler = getAllOrdersAsync;

const getOrderList = new Common("/list", "get");
getOrderList.handler = getOrderListAsync;
getOrderList.permission = "order:list";

const getOrderDetail = new Common("/detail", "get");
getOrderDetail.handler = getOrderDetailAsync;
getOrderDetail.permission = "order:view";

const createOrder = new Common("/create", "post");
createOrder.handler = createOrderAsync;
createOrder.permission = "order:create";

const updateOrder = new Common("/update", "post");
updateOrder.handler = updateOrderAsync;
updateOrder.permission = "order:update";

const deleteOrder = new Common("/delete", "post");
deleteOrder.handler = deleteOrderAsync;
deleteOrder.permission = "order:delete";

module.exports = {
  getAllOrders,
  getOrderList,
  getOrderDetail,
  createOrder,
  updateOrder,
  deleteOrder,
};