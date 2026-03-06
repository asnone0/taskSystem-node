const { mysqlDb } = require("../../config/db");
const winston = require("winston");
const moment = require("moment");
// 创建一个logger实例
const logger = winston.createLogger({
  level: "info",
  format: winston.format.json(),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "logs/combined.log" }),
  ],
});

/**
 *
 * @param {*} sql sql语句
 * @param {*} res res返回给前端的数据
 */
const sqlOperate = (sql, res) => {
  try {
    return new Promise((resolve, reject) => {
      mysqlDb.query(sql, (err, result) => {
        if (err) {
          return errSend(res, err);
        } else {
          resolve(result);
        }
      });
    });
  } catch (err) {
    return errSend(res, err);
  }
};

/**
 *
 * @param {*} sql sql语句
 * @param {*} res res返回给前端的数据
 */
const commonSqlOperate = (sql) => {
  try {
    return new Promise((resolve, reject) => {
      mysqlDb.query(sql, (err, result) => {
        if (err) {
          throw new Error(err);
        } else {
          resolve(result);
        }
      });
    });
  } catch (err) {
    console.log(err);
  }
};

/**
 * 支持参数化查询的 SQL 操作方法
 * @param {string} sql SQL语句
 * @param {array} [params] 参数数组（可选）
 * @param {object} res 响应对象
 */
const sqlUploadOperate = (sql, params, res) => {
  // 兼容旧调用方式（无 params 参数）
  if (
    arguments.length === 2 &&
    typeof params === "object" &&
    !Array.isArray(params)
  ) {
    res = params;
    params = [];
  }

  return new Promise((resolve, reject) => {
    mysqlDb.query(sql, params, (err, result) => {
      // 注意这里增加了 params
      if (err) {
        return errSend(res, err);
      } else {
        resolve(result);
      }
    });
  });
};

/**
 *
 * @param {*} res
 * @param {*} data
 * @param {*} total
 */

const successTotalSend = (res, data, total) => {
  const date = moment().format("YYYY-MM-DD HH:mm:ss");
  logger.info(`${date}`, data);
  res.send({
    code: 0,
    msg: "success",
    total: total,
    data: data,
  });
};

/**
 * @param {*} res
 * @param {*} data
 */
const successImgSend = (res, data) => {
  const date = moment().format("YYYY-MM-DD HH:mm:ss");
  logger.info(`${date}`, data);
  res.set("Content-Type", "image/png");
  res.send(data);
};

/**
 *
 * @param {*} res
 * @param {*} data
 */

const successSend = (res, data) => {
  const date = moment().format("YYYY-MM-DD HH:mm:ss");
  logger.info(`${date}`, data);
  res.send({
    code: 0,
    msg: "success",
    data: data,
  });
};

/**
 *
 * @param {*} res
 * @param {*} err
 */
const errSend = (res, err) => {
  const date = moment().format("YYYY-MM-DD HH:mm:ss");
  logger.error(`${date}`, err);
  res.send({
    code: -1,
    msg: "error",
    data: err,
  });
};

/**
 * 自定义报错内容
 * @param {*} res
 * @param {*} msg
 */

const errMsgSend = (res, msg) => {
  const date = moment().format("YYYY-MM-DD HH:mm:ss");
  logger.error(`${date}`, msg);
  res.send({
    code: -1,
    msg: msg,
  });
};

/**
 *
 * @param {*} path 路径
 * @param {*} method 请求方式
 */
class Common {
  constructor(path, method) {
    this.path = path;
    this.method = method;
  }
  handler(req, res) {}
}

module.exports = {
  successSend,
  errSend,
  sqlOperate,
  successTotalSend,
  sqlUploadOperate,
  successImgSend,
  errMsgSend,
  commonSqlOperate,
  Common,
};
