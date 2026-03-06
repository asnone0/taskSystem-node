const mysql = require("mysql");
const { MongoClient } = require("mongodb");

// MySQL 配置
const mysqlDb = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "root",
  database: "tasksystem",
});

// MongoDB 配置
const mongoUri = "mongodb://localhost:27017"; // MongoDB 地址
const mongoDbName = "miniProgram"; // 数据库名称

let mongoClient;
let mongoDbInstance;

// 连接 MongoDB 的异步函数
async function connectMongoDB() {
  if (!mongoClient) {
    mongoClient = new MongoClient(mongoUri);
    await mongoClient.connect();
    mongoDbInstance = mongoClient.db(mongoDbName);
    console.log("MongoDB connected successfully!");
  }
  return mongoDbInstance;
}

module.exports = {
  mysqlDb,
  connectMongoDB, // 导出 MongoDB 连接函数
};
