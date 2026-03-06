/**
 * 接口的配置文件
 *
 */
const apiConfig = require("./apiConfig");
const auth = require("../modules/auth/index");

module.exports = (server) => {
  server.use("/api", apiConfig);
  server.use("/auth", auth);
};
