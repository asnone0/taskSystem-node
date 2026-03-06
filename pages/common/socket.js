const jwt = require("jsonwebtoken");
const { connectMongoDB } = require("../../config/db"); // 引入 MongoDB 连接函数
const { commonSqlOperate } = require("../../pages/common/publicOperate");
const config = require("../../config/config");
const moment = require("moment");

// 存储在线用户信息 { uid: socketId }
const onlineUsers = new Map();

const socketAsync = async (socket) => {
  const token = socket.handshake.auth.token;

  try {
    // 验证 JWT Token
    const decoded = jwt.verify(token, config.jwtSecretKey);
    const uid = decoded.uid;
    const nickName = decoded.nickName;

    // 绑定用户 ID 和 socket ID
    onlineUsers.set(uid, socket.id);

    // 用户上线后，推送未读消息
    await pushUnreadMessages(socket, uid);

    // 处理私聊消息
    socket.on("privateMessage", async ({ toUserId, message }) => {
      const selectSql = `SELECT * FROM users WHERE uid = '${toUserId}'`;
      const list = await commonSqlOperate(selectSql);
      const recipientSocketId = onlineUsers.get(toUserId);

      // 保存私聊信息到 MongoDB
      try {
        const db = await connectMongoDB(); // 获取 MongoDB 数据库实例
        const collection = db.collection("privateMessages"); // 指定集合

        await collection.insertOne({
          uid,
          nickName,
          toUid: list[0].uid,
          toNikeName: list[0].nick_name,
          message,
          timestamp: moment().format("YYYY-MM-DD HH:mm:ss"), // 添加时间戳
          isRead: false, // 标记为未读
        });
      } catch (err) {
        console.error("保存消息失败：", err);
      }

      // 如果目标用户在线，实时推送
      if (recipientSocketId) {
        socket.to(recipientSocketId).emit("receivePrivateMessage", {
          fromUserId: uid,
          nickName: nickName,
          message,
          timestamp: moment().format("YYYY-MM-DD HH:mm:ss"),
        });
      }
      // 目标用户不在线时，不返回错误，消息已存储到数据库
    });

    // 用户断开连接
    socket.on("disconnect", () => {
      onlineUsers.delete(uid);
    });
  } catch (err) {
    socket.disconnect(true);
  }
};

/**
 * 推送未读消息给上线用户
 */
async function pushUnreadMessages(socket, uid) {
  try {
    const db = await connectMongoDB();
    const collection = db.collection("privateMessages");

    // 查询该用户的未读消息
    const unreadMessages = await collection
      .find({ toUid: uid, isRead: false })
      .sort({ timestamp: 1 })
      .toArray();

    if (unreadMessages.length > 0) {
      console.log(`用户 ${uid} 上线，推送 ${unreadMessages.length} 条未读消息`);

      // 逐条推送未读消息
      for (const msg of unreadMessages) {
        socket.emit("receivePrivateMessage", {
          fromUserId: msg.uid,
          nickName: msg.nickName,
          message: msg.message,
          timestamp: msg.timestamp,
        });

        // 标记为已读
        await collection.updateOne(
          { _id: msg._id },
          { $set: { isRead: true } },
        );
      }
    }
  } catch (err) {
    console.error("推送未读消息失败：", err);
  }
}

module.exports = {
  socketAsync,
};
