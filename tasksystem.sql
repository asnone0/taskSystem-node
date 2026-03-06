/*
 Navicat Premium Data Transfer

 Source Server         : localhost
 Source Server Type    : MySQL
 Source Server Version : 80012
 Source Host           : localhost:3306
 Source Schema         : tasksystem

 Target Server Type    : MySQL
 Target Server Version : 80012
 File Encoding         : 65001

 Date: 05/03/2026 23:10:14
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for biz_order
-- ----------------------------
DROP TABLE IF EXISTS `biz_order`;
CREATE TABLE `biz_order`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '商单名称',
  `leader_id` bigint(20) NULL DEFAULT NULL COMMENT '负责人ID',
  `client_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '甲方名称',
  `prepaid_amount` decimal(10, 2) NULL DEFAULT 0.00 COMMENT '预付金额',
  `total_amount` decimal(10, 2) NULL DEFAULT 0.00 COMMENT '总付金额',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '描述',
  `images` json NULL COMMENT '上传图片列表 JSON 数组',
  `delivery_nodes` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '交付节点 (字符串描述)',
  `deadline` datetime NULL DEFAULT NULL COMMENT '截至时间/交付时间',
  `status` tinyint(4) NULL DEFAULT 0 COMMENT '状态: 0-待分配, 1-已分配, 2-进行中, 3-待交付, 4-已完成, 5-已超时',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `del` tinyint(1) NULL DEFAULT 0 COMMENT '逻辑删除',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_leader_id`(`leader_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '商单表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of biz_order
-- ----------------------------
INSERT INTO `biz_order` VALUES (1, '新的分镜提示词', 1, '', 0.00, 0.00, '', '[]', '[]', '2026-03-04 17:30:38', 0, '2026-03-04 17:30:34', '2026-03-04 17:31:05', 1);
INSERT INTO `biz_order` VALUES (2, '办公室-白天', 2, '212121', 21211221.00, 2121.00, '', '[]', '[]', '2026-03-04 17:31:07', 0, '2026-03-04 17:31:18', '2026-03-04 23:36:24', 1);
INSERT INTO `biz_order` VALUES (3, '第一集', 1, '', 0.00, 0.00, '', '[]', '[]', '2026-03-04 21:43:22', 0, '2026-03-04 17:32:06', '2026-03-04 23:36:22', 1);
INSERT INTO `biz_order` VALUES (4, '2112', 1, '121221121212122121', 121212.00, 1212.00, '', NULL, '[]', '2026-03-26 23:35:51', 3, '2026-03-04 23:35:51', '2026-03-05 11:24:24', 0);
INSERT INTO `biz_order` VALUES (5, '12211212', 2, '212121', 0.00, 0.00, '', '[\"https://oneshot-bullet.oss-cn-chengdu.aliyuncs.com/1772639571398-007gNjRZgy1i15vhb418pj32dc35s1ky.jpg\", \"https://oneshot-bullet.oss-cn-chengdu.aliyuncs.com/1772639784180-007gNjRZgy1i5ghg3k4o6j30u0140q91.jpg\"]', '[]', '2026-03-20 23:56:33', 1, '2026-03-04 23:42:11', '2026-03-05 22:47:29', 0);
INSERT INTO `biz_order` VALUES (6, '新的分镜提示词', 2, '212121', 122121.00, 1221.00, '212121', '[\"https://oneshot-bullet.oss-cn-chengdu.aliyuncs.com/1772686153718-Snipaste_2026-02-28_17-56-01.png\"]', '[]', '2026-03-25 12:49:00', 0, '2026-03-05 12:49:08', '2026-03-05 22:47:23', 0);

-- ----------------------------
-- Table structure for biz_task
-- ----------------------------
DROP TABLE IF EXISTS `biz_task`;
CREATE TABLE `biz_task`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `title` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '任务标题',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '任务描述',
  `creator_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '创建人username\r\n',
  `creator_id` bigint(20) NOT NULL COMMENT '创建人ID',
  `leader_id` bigint(20) NULL DEFAULT NULL COMMENT '负责人ID (空则为待分配)',
  `team_id` bigint(20) NULL DEFAULT NULL COMMENT '所属团队ID',
  `order_id` bigint(20) NULL DEFAULT NULL COMMENT '所属商单ID (外键)',
  `deadline` datetime NULL DEFAULT NULL COMMENT '截至时间',
  `status` tinyint(4) NULL DEFAULT 0 COMMENT '状态: 0-待分配, 1-已分配, 2-进行中, 3-待交付, 4-已完成, 5-已超时',
  `review_status` tinyint(4) NULL DEFAULT 0 COMMENT '审核状态：0-未提交，1-待审核，2-已通过，3-已驳回',
  `last_submit_time` datetime NULL DEFAULT NULL COMMENT '最后提交时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `del` tinyint(1) NULL DEFAULT 0 COMMENT '逻辑删除',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_creator`(`creator_id` ASC) USING BTREE,
  INDEX `idx_leader`(`leader_id` ASC) USING BTREE,
  INDEX `idx_team`(`team_id` ASC) USING BTREE,
  INDEX `idx_order`(`order_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '任务表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of biz_task
-- ----------------------------
INSERT INTO `biz_task` VALUES (1, '1221211', '21122112', '野性', 1, 1, 1, NULL, '2026-03-18 17:28:10', 0, 0, NULL, '2026-03-04 17:11:55', '2026-03-04 17:29:47', 1);
INSERT INTO `biz_task` VALUES (2, '测试轮播图', '', '野性', 1, 1, 1, 2, NULL, 1, 1, '2026-03-05 22:02:54', '2026-03-04 17:14:07', '2026-03-05 22:02:54', 0);
INSERT INTO `biz_task` VALUES (3, '新的任务', '1212212112', 'admin', 2, 2, 1, NULL, '2026-03-05 12:50:11', 1, 0, NULL, '2026-03-05 11:23:11', '2026-03-05 21:14:01', 0);
INSERT INTO `biz_task` VALUES (4, '2121212121', '', 'admin', 2, 2, 1, 2, '2026-03-05 11:23:50', 1, 0, NULL, '2026-03-05 11:23:55', '2026-03-05 21:13:55', 0);
INSERT INTO `biz_task` VALUES (5, '测试轮播图', '', 'admin', 2, 1, 1, 1, '2026-03-05 13:07:44', 1, 3, '2026-03-05 21:45:02', '2026-03-05 13:07:44', '2026-03-05 22:04:58', 0);
INSERT INTO `biz_task` VALUES (6, '新的任务', '', 'asnone0', 1, 1, 1, 6, '2026-03-27 22:07:52', 0, 0, NULL, '2026-03-05 22:07:58', '2026-03-05 22:07:58', 0);

-- ----------------------------
-- Table structure for biz_task_submission
-- ----------------------------
DROP TABLE IF EXISTS `biz_task_submission`;
CREATE TABLE `biz_task_submission`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键 ID',
  `task_id` bigint(20) NOT NULL COMMENT '任务 ID',
  `submitter_id` bigint(20) NOT NULL COMMENT '提交人 ID',
  `submitter_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '提交人姓名',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '提交内容描述',
  `attachments` json NULL COMMENT '附件列表 JSON 数组',
  `status` tinyint(4) NULL DEFAULT 0 COMMENT '审核状态：0-待审核，1-通过，2-驳回',
  `reviewer_id` bigint(20) NULL DEFAULT NULL COMMENT '审核人 ID',
  `reviewer_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '审核人姓名',
  `review_comment` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '审核意见',
  `review_time` datetime NULL DEFAULT NULL COMMENT '审核时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '提交时间',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `del` tinyint(1) NULL DEFAULT 0 COMMENT '逻辑删除',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_task_id`(`task_id` ASC) USING BTREE,
  INDEX `idx_submitter_id`(`submitter_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '任务提交记录表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of biz_task_submission
-- ----------------------------
INSERT INTO `biz_task_submission` VALUES (1, 5, 1, 'asnone0', '2111212', '[null]', 3, 1, 'asnone0', '211212', '2026-03-05 21:44:52', '2026-03-05 21:44:40', '2026-03-05 21:44:52', 0);
INSERT INTO `biz_task_submission` VALUES (2, 5, 1, 'asnone0', '12121212', NULL, 3, 1, 'asnone0', '21211212', '2026-03-05 22:04:58', '2026-03-05 21:45:02', '2026-03-05 22:04:58', 0);
INSERT INTO `biz_task_submission` VALUES (3, 2, 1, 'asnone0', '', '[null]', 0, NULL, NULL, NULL, NULL, '2026-03-05 22:02:54', '2026-03-05 22:02:54', 0);

-- ----------------------------
-- Table structure for sys_permission
-- ----------------------------
DROP TABLE IF EXISTS `sys_permission`;
CREATE TABLE `sys_permission`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '权限名称 (如: 商单管理)',
  `code` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '权限标识 (英文Key, 如: order:list, task:create)',
  `type` tinyint(4) NOT NULL DEFAULT 1 COMMENT '类型: 1-菜单, 2-按钮/操作, 3-接口',
  `parent_id` bigint(20) NULL DEFAULT 0 COMMENT '父级ID (用于构建树形菜单)',
  `path` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '前端路由路径 (仅菜单类型需要)',
  `icon` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '图标 (仅菜单类型需要)',
  `sort` int(11) NULL DEFAULT 0 COMMENT '排序',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `del` tinyint(1) NULL DEFAULT 0 COMMENT '逻辑删除',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_code`(`code` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 51 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '权限表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of sys_permission
-- ----------------------------
INSERT INTO `sys_permission` VALUES (1, '系统管理', 'system:view', 1, 0, '/system', 'Setting', 5, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (2, '商单管理', 'order:view', 1, 2, '/orders', 'Document', 2, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (3, '任务管理', 'task:view', 1, 3, '/tasks', 'List', 2, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (4, '仪表盘', 'dashboard:view', 1, 0, '/dashboard', 'DataBoard', 1, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (5, '用户管理', 'system:user', 1, 1, '/users', 'User', 1, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (6, '团队管理', 'system:team', 1, 1, '/teams', 'Team', 2, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (7, '角色管理', 'system:role', 1, 1, '/roles', 'Role', 3, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (8, '权限管理', 'system:permission', 1, 1, '/permissions', 'Permission', 4, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (9, '查看用户列表', 'user:list', 2, 5, NULL, NULL, 1, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (10, '查看用户详情', 'user:view', 2, 5, NULL, NULL, 2, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (11, '创建用户', 'user:create', 2, 5, NULL, NULL, 3, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (12, '编辑用户', 'user:update', 2, 5, NULL, NULL, 4, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (13, '删除用户', 'user:delete', 2, 5, NULL, NULL, 5, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (16, '查看团队列表', 'team:list', 2, 6, NULL, NULL, 1, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (17, '查看团队详情', 'team:view', 2, 6, NULL, NULL, 2, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (18, '创建团队', 'team:create', 2, 6, NULL, NULL, 3, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (19, '编辑团队', 'team:update', 2, 6, NULL, NULL, 4, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (20, '管理团队成员', 'team:manage', 2, 6, NULL, NULL, 5, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (21, '删除团队', 'team:delete', 2, 6, NULL, NULL, 6, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (23, '查看角色列表', 'role:list', 2, 7, NULL, NULL, 1, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (24, '查看角色详情', 'role:view', 2, 7, NULL, NULL, 2, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (25, '创建角色', 'role:create', 2, 7, NULL, NULL, 3, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (26, '编辑角色', 'role:update', 2, 7, NULL, NULL, 4, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (27, '分配权限', 'role:assign', 2, 7, NULL, NULL, 5, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (28, '删除角色', 'role:delete', 2, 7, NULL, NULL, 6, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (30, '查看权限列表', 'permission:list', 2, 8, NULL, NULL, 1, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (31, '查看权限详情', 'permission:view', 2, 8, NULL, NULL, 2, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (32, '创建权限', 'permission:create', 2, 8, NULL, NULL, 3, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (33, '编辑权限', 'permission:update', 2, 8, NULL, NULL, 4, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (34, '删除权限', 'permission:delete', 2, 8, NULL, NULL, 5, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (37, '查看商单列表', 'order:list', 2, 2, NULL, NULL, 1, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (38, '创建商单', 'order:create', 2, 2, NULL, NULL, 3, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (39, '编辑商单', 'order:update', 2, 2, NULL, NULL, 4, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (40, '删除商单', 'order:delete', 2, 2, NULL, NULL, 5, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (44, '查看任务列表', 'task:list', 2, 3, NULL, NULL, 1, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (45, '创建任务', 'task:create', 2, 3, NULL, NULL, 3, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (46, '编辑任务', 'task:update', 2, 3, NULL, NULL, 4, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (47, '分配任务', 'task:assign', 2, 3, NULL, NULL, 5, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (48, '删除任务', 'task:delete', 2, 3, NULL, NULL, 6, '2026-03-05 12:57:33', 0);
INSERT INTO `sys_permission` VALUES (51, '提交任务', 'task:submit', 2, 3, NULL, NULL, 6, '2026-03-05 20:34:03', 0);
INSERT INTO `sys_permission` VALUES (52, '审核任务', 'task:review', 2, 3, NULL, NULL, 7, '2026-03-05 20:34:03', 0);

-- ----------------------------
-- Table structure for sys_role
-- ----------------------------
DROP TABLE IF EXISTS `sys_role`;
CREATE TABLE `sys_role`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '角色名称',
  `permissions` json NULL COMMENT '权限JSON: {\"order\":1, \"task\":0, ...}',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `del` tinyint(1) NULL DEFAULT 0 COMMENT '逻辑删除: 0-正常, 1-删除',
  `description` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '描述',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 9 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '角色表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of sys_role
-- ----------------------------
INSERT INTO `sys_role` VALUES (1, '超级管理员', NULL, '2026-03-05 20:16:02', '2026-03-05 20:16:02', 0, NULL);
INSERT INTO `sys_role` VALUES (2, '团队负责人', NULL, '2026-03-05 20:16:15', '2026-03-05 20:16:15', 0, NULL);
INSERT INTO `sys_role` VALUES (3, '普通员工', NULL, '2026-03-05 20:16:34', '2026-03-05 20:16:34', 0, NULL);

-- ----------------------------
-- Table structure for sys_role_permission
-- ----------------------------
DROP TABLE IF EXISTS `sys_role_permission`;
CREATE TABLE `sys_role_permission`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `role_id` bigint(20) NOT NULL COMMENT '角色ID',
  `permission_id` bigint(20) NOT NULL COMMENT '权限ID',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_role_perm`(`role_id` ASC, `permission_id` ASC) USING BTREE COMMENT '防止重复授权',
  INDEX `idx_permission_id`(`permission_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 53 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '角色权限关联表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of sys_role_permission
-- ----------------------------
INSERT INTO `sys_role_permission` VALUES (4, 1, 2, '2026-03-05 10:35:57');
INSERT INTO `sys_role_permission` VALUES (5, 1, 1, '2026-03-05 10:35:57');
INSERT INTO `sys_role_permission` VALUES (6, 1, 3, '2026-03-05 10:35:57');
INSERT INTO `sys_role_permission` VALUES (7, 1, 4, '2026-03-05 10:35:57');
INSERT INTO `sys_role_permission` VALUES (8, 1, 5, '2026-03-05 10:35:57');
INSERT INTO `sys_role_permission` VALUES (19, 6, 1, '2026-03-05 10:54:29');
INSERT INTO `sys_role_permission` VALUES (20, 6, 2, '2026-03-05 10:54:29');
INSERT INTO `sys_role_permission` VALUES (21, 6, 3, '2026-03-05 10:54:29');
INSERT INTO `sys_role_permission` VALUES (22, 6, 4, '2026-03-05 10:54:29');
INSERT INTO `sys_role_permission` VALUES (23, 6, 5, '2026-03-05 10:54:29');
INSERT INTO `sys_role_permission` VALUES (29, 7, 1, '2026-03-05 11:18:18');
INSERT INTO `sys_role_permission` VALUES (30, 7, 2, '2026-03-05 11:18:18');
INSERT INTO `sys_role_permission` VALUES (31, 7, 3, '2026-03-05 11:18:18');
INSERT INTO `sys_role_permission` VALUES (32, 7, 4, '2026-03-05 11:18:18');
INSERT INTO `sys_role_permission` VALUES (33, 7, 5, '2026-03-05 11:18:18');
INSERT INTO `sys_role_permission` VALUES (51, 5, 28, '2026-03-05 12:51:22');
INSERT INTO `sys_role_permission` VALUES (52, 5, 1, '2026-03-05 12:51:22');

-- ----------------------------
-- Table structure for sys_team
-- ----------------------------
DROP TABLE IF EXISTS `sys_team`;
CREATE TABLE `sys_team`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '团队名称',
  `leader_id` bigint(20) NULL DEFAULT NULL COMMENT '负责人ID (关联 sys_user.id)',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL COMMENT '描述',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `del` tinyint(1) NULL DEFAULT 0 COMMENT '逻辑删除: 0-正常, 1-删除',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_leader_id`(`leader_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '团队表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of sys_team
-- ----------------------------
INSERT INTO `sys_team` VALUES (1, '超级团队', 1, '', '2026-03-04 17:34:35', '2026-03-05 16:49:09', 0);
INSERT INTO `sys_team` VALUES (2, '新的分镜提示词', 1, '12121221', '2026-03-04 17:35:00', '2026-03-05 13:09:29', 0);
INSERT INTO `sys_team` VALUES (3, '21121212', 1, '12121212', '2026-03-04 17:35:10', '2026-03-04 17:35:10', 0);

-- ----------------------------
-- Table structure for sys_team_member
-- ----------------------------
DROP TABLE IF EXISTS `sys_team_member`;
CREATE TABLE `sys_team_member`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT,
  `team_id` bigint(20) NOT NULL COMMENT '团队ID',
  `user_id` bigint(20) NOT NULL COMMENT '用户ID',
  `join_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '加入时间',
  `del` tinyint(1) NULL DEFAULT 0 COMMENT '逻辑删除',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_team_user`(`team_id` ASC, `user_id` ASC) USING BTREE COMMENT '防止重复加入'
) ENGINE = InnoDB AUTO_INCREMENT = 10 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '团队成员关联表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of sys_team_member
-- ----------------------------
INSERT INTO `sys_team_member` VALUES (1, 1, 2, '2026-03-04 17:34:43', 0);
INSERT INTO `sys_team_member` VALUES (2, 1, 1, '2026-03-04 17:34:46', 0);
INSERT INTO `sys_team_member` VALUES (3, 2, 1, '2026-03-05 00:46:12', 0);
INSERT INTO `sys_team_member` VALUES (4, 2, 2, '2026-03-05 00:46:23', 0);
INSERT INTO `sys_team_member` VALUES (5, 3, 1, '2026-03-05 10:36:25', 0);
INSERT INTO `sys_team_member` VALUES (6, 3, 2, '2026-03-05 10:36:27', 0);

-- ----------------------------
-- Table structure for sys_user
-- ----------------------------
DROP TABLE IF EXISTS `sys_user`;
CREATE TABLE `sys_user`  (
  `id` bigint(20) NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '用户名',
  `password` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '密码(加密)',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '邮箱',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '真实姓名',
  `role_id` bigint(20) NULL DEFAULT NULL COMMENT '角色ID',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `del` tinyint(1) NULL DEFAULT 0 COMMENT '逻辑删除: 0-正常, 1-删除',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_username`(`username` ASC) USING BTREE,
  INDEX `idx_role_id`(`role_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '用户表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of sys_user
-- ----------------------------
INSERT INTO `sys_user` VALUES (1, 'asnone0', '$2a$10$eKF6lEGSwQ.7sWoujzEvlOSTU/PFj.Vvpgx59/kfvVZPltx8X7GbC', '123@qq.com', '野性', 3, '2026-03-04 14:02:55', '2026-03-05 20:20:45', 0);
INSERT INTO `sys_user` VALUES (2, 'admin', '$2a$10$NZZgnsEpS94EL9J0wMzLjuhzZCqM.56QS64kt185etuhBKrsArMpK', 'admin@qq.com', '管理员', 1, '2026-03-05 00:27:27', '2026-03-05 15:23:38', 0);

SET FOREIGN_KEY_CHECKS = 1;
