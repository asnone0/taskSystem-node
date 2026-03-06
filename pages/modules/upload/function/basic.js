const { successSend, errSend } = require("../../../common/publicOperate");
const OSS = require("ali-oss");

const ossConfig = require("../../../../config/oss");

// 初始化 OSS 客户端
const client = new OSS({
  // region: 'cn-chengdu-a',
  endpoint: ossConfig.endpoint,
  accessKeyId: ossConfig.accessKeyId,
  accessKeySecret: ossConfig.accessKeySecret,
  bucket: ossConfig.bucket,
});

// 上传图片接口
const uploadAsync = async (req, res) => {
  const file = req.file; // ✅ 使用 multer 解析后的 req.file 获取文件
  if (!file) {
    return errSend(res, "未上传文件");
  }

  try {
    // 设置 OSS 中保存的文件名
    const fileName = `${Date.now()}-${file.originalname}`;

    // 上传到 OSS（使用本地临时路径）
    const result = await client.put(fileName, file.path);

    // 返回访问地址
    const fileUrl = result.url;
    successSend(res, { url: fileUrl });
  } catch (error) {
    console.error("上传失败:", error);
    errSend(res, "上传失败");
  }
};

module.exports = { uploadAsync };
