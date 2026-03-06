const { errSend } = require("../../common/publicOperate");

// 权限验证中间件
// const checkPermission = (requiredPermission) => {
//   return async (req, res, next) => {
//     try {
//       // 从 req.user 获取用户信息（JWT 中间件已设置）
//       if (!req.user || !req.user.id) {
//         return errSend(res, "用户未登录");
//       }

//       // 超级管理员（role_id = 0 或 1）跳过权限验证
//       if (req.user.role_id === 0 || req.user.role_id === 1) {
//         return next();
//       }

//       // 获取用户的权限列表（从 sys_role_permission 表查询）
//       const { sqlOperate } = require("../../common/publicOperate");
//       const permissionSql = `
//         SELECT p.code 
//         FROM sys_permission p
//         INNER JOIN sys_role_permission rp ON p.id = rp.permission_id
//         WHERE rp.role_id = ${req.user.role_id} AND p.del = 0
//       `;

//       const permissionList = await sqlOperate(permissionSql, res);
//       const userPermissions = (permissionList || []).map((p) => p.code);

//       // 验证权限
//       if (requiredPermission && !userPermissions.includes(requiredPermission)) {
//         return errSend(res, "无权访问此资源", 403);
//       }

//       // 将权限列表附加到 req 对象，供后续使用
//       req.userPermissions = userPermissions;
//       next();
//     } catch (err) {
//       console.log(err);
//       errSend(res, "权限验证失败");
//     }
//   };
// };

// 权限验证中间件
const checkPermission = (requiredPermission) => {
  return async (req, res, next) => {
    // 暂时跳过权限验证，直接放行
    return next();
  };
};



module.exports = { checkPermission };
