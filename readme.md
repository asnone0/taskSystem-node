# 工程相关信息

## node 版本

16.20.2

## 运行依赖

npm start 启动

> 前提你得有 nodemon，没有就命令行安装一个
> npm install nodemon -g

不想下载可以直接 node server.js

### 公共方法

pages --> common 下面都是公共的方法

### 路由配置

pages --> modules --> router 下面就是路由配置

### 配置文件夹

config

### 静态资源

public

### 数据库

oneshot.sql
版本
MySQL5.7.26

# 接口文档

> 根路径：http://127.0.0.1:8089
>
> **注意**：以/api 路径的接口都需要 token，token 则需要通过登录接口获取
>
> code：0 则是接口调用成功
>
> code：500 则是接口调用错误

### 认证接口

- 登录
  - 请求路径：/api/auth/login
  - 请求方法：post
  - 请求参数：username, password
  - 返回数据：{ code: 0, data: { token: "Bearer token 字符串", user: { id, username, email, name, role_id, role_name, permissions } } }

- 注册
  - 请求路径：/api/auth/register
  - 请求方法：post
  - 请求参数：username, password, email, name, role_id(可选)
  - 返回数据：{ code: 0, data: { message: "注册成功", username } }

- 退出登录
  - 请求路径：/api/auth/logout
  - 请求方法：post
  - 请求参数：无
  - 返回数据：{ code: 0, data: { message: "退出成功" } }

- 获取当前用户信息
  - 请求路径：/api/auth/current
  - 请求方法：get
  - 请求参数：无（需要 token）
  - 返回数据：{ code: 0, data: { id, username, email, name, role_id, role_name, permissions } }

- 修改密码
  - 请求路径：/api/auth/changePassword
  - 请求方法：post
  - 请求参数：oldPassword, newPassword（需要 token）
  - 返回数据：{ code: 0, data: { message: "密码修改成功" } }

### 用户接口

- 获取全部用户（用于前端选择器）
  - 请求路径：/api/users/all
  - 请求方法：get
  - 请求参数：keyword(可选，支持用户名或姓名搜索)
  - 返回数据：{ code: 0, data: [{ id, username, name, role_id }] }
  - 说明：不分页，返回所有用户，仅包含选择器所需字段

- 获取用户列表（分页）
  - 请求路径：/api/users/list
  - 请求方法：get
  - 请求参数：username(可选), name(可选), role_id(可选), page(可选，默认 1), pageSize(可选，默认 10)
  - 返回数据：{ code: 0, data: { list: [用户列表], pagination: { page, pageSize, total, totalPages } } }
  - 说明：普通用户只能查看自己，管理员可查看所有用户

- 获取用户详情
  - 请求路径：/api/users/detail
  - 请求方法：get
  - 请求参数：id
  - 返回数据：{ code: 0, data: { id, username, email, name, role_id, create_time, update_time } }
  - 说明：普通用户只能查看自己，管理员可查看所有用户

- 获取用户信息
  - 请求路径：/api/users/info
  - 请求方法：get
  - 请求参数：无（从 token 中获取当前用户）
  - 返回数据：{ code: 0, data: { id, username, email, name, role_id, create_time, update_time } }
  - 说明：获取当前登录用户的个人信息

- 创建用户
  - 请求路径：/api/users/create
  - 请求方法：post
  - 请求参数：username, password, email(可选), name(可选), role_id(可选)
  - 返回数据：{ code: 0, data: { message: "创建成功" } }
  - 说明：用户名和密码必填，密码会自动加密

- 更新用户
  - 请求路径：/api/users/update
  - 请求方法：post
  - 请求参数：id, email(可选), name(可选), role_id(可选，仅管理员), password(可选)
  - 返回数据：{ code: 0, data: { message: "更新成功" } }
  - 说明：普通用户只能修改自己，管理员可修改所有用户

- 删除用户
  - 请求路径：/api/users/delete
  - 请求方法：post
  - 请求参数：id
  - 返回数据：{ code: 0, data: { message: "删除成功" } }
  - 说明：仅管理员可删除，不能删除自己，逻辑删除（del = 1）

### 角色接口

- 获取角色列表
  - 请求路径：/api/roles/list
  - 请求方法：get
  - 请求参数：name(可选)
  - 返回数据：{ code: 0, data: [{ id, name, permissions, create_time, update_time }] }

- 获取角色详情
  - 请求路径：/api/roles/detail
  - 请求方法：get
  - 请求参数：id
  - 返回数据：{ code: 0, data: { id, name, permissions, create_time, update_time } }

- 获取角色权限
  - 请求路径：/api/roles/permissions
  - 请求方法：get
  - 请求参数：id
  - 返回数据：{ code: 0, data: [permission_id1, permission_id2, ...] }

- 创建角色
  - 请求路径：/api/roles/create
  - 请求方法：post
  - 请求参数：name, permissions(可选), permission_ids(可选)
  - 返回数据：{ code: 0, data: { message: "创建成功", id } }

- 更新角色
  - 请求路径：/api/roles/update
  - 请求方法：post
  - 请求参数：id, name(可选), permissions(可选), permission_ids(可选)
  - 返回数据：{ code: 0, data: { message: "更新成功" } }

- 分配权限给角色
  - 请求路径：/api/roles/assign
  - 请求方法：post
  - 请求参数：role_id, permission_ids
  - 返回数据：{ code: 0, data: { message: "分配成功" } }

- 删除角色
  - 请求路径：/api/roles/delete
  - 请求方法：post
  - 请求参数：id
  - 返回数据：{ code: 0, data: { message: "删除成功" } }
  - 说明：有用户正在使用此角色时无法删除

### 权限接口

- 获取权限列表
  - 请求路径：/api/permissions/list
  - 请求方法：get
  - 请求参数：type(可选), parent_id(可选)
  - 返回数据：{ code: 0, data: [{ id, name, code, type, parent_id, path, icon, sort }] }

- 获取权限树
  - 请求路径：/api/permissions/tree
  - 请求方法：get
  - 请求参数：无
  - 返回数据：{ code: 0, data: [{ id, name, code, type, parent_id, path, icon, sort, children: [] }] }
  - 说明：返回树形结构，用于前端菜单渲染

- 获取权限详情
  - 请求路径：/api/permissions/detail
  - 请求方法：get
  - 请求参数：id
  - 返回数据：{ code: 0, data: { id, name, code, type, parent_id, path, icon, sort } }

- 创建权限
  - 请求路径：/api/permissions/create
  - 请求方法：post
  - 请求参数：name, code, type(可选), parent_id(可选), path(可选), icon(可选), sort(可选)
  - 返回数据：{ code: 0, data: { message: "创建成功" } }

- 更新权限
  - 请求路径：/api/permissions/update
  - 请求方法：post
  - 请求参数：id, name(可选), code(可选), type(可选), parent_id(可选), path(可选), icon(可选), sort(可选)
  - 返回数据：{ code: 0, data: { message: "更新成功" } }

- 删除权限
  - 请求路径：/api/permissions/delete
  - 请求方法：post
  - 请求参数：id
  - 返回数据：{ code: 0, data: { message: "删除成功" } }
  - 说明：存在子权限时无法删除

### 团队接口

- 获取团队列表
  - 请求路径：/api/teams/list
  - 请求方法：get
  - 请求参数：无
  - 返回数据：{ code: 0, data: [{ id, name, leader_id, description, create_time, update_time }] }

- 获取团队详情
  - 请求路径：/api/teams/detail
  - 请求方法：get
  - 请求参数：id
  - 返回数据：{ code: 0, data: { id, name, leader_id, description, create_time, update_time, members: [{ id, username, name, email, join_time }] } }
  - 说明：包含团队成员列表

- 创建团队
  - 请求路径：/api/teams/create
  - 请求方法：post
  - 请求参数：name, leader_id(可选), description(可选)
  - 返回数据：{ code: 0, data: { message: "创建成功" } }

- 更新团队
  - 请求路径：/api/teams/update
  - 请求方法：post
  - 请求参数：id, name(可选), leader_id(可选), description(可选)
  - 返回数据：{ code: 0, data: { message: "更新成功" } }
  - 说明：支持部分字段更新，leader_id 可为 NULL

- 添加团队成员
  - 请求路径：/api/teams/member/add
  - 请求方法：post
  - 请求参数：team_id, user_id
  - 返回数据：{ code: 0, data: { message: "添加成员成功" } }

- 移除团队成员
  - 请求路径：/api/teams/member/remove
  - 请求方法：post
  - 请求参数：team_id, user_id
  - 返回数据：{ code: 0, data: { message: "移除成员成功" } }
  - 说明：逻辑删除团队成员关系

- 删除团队
  - 请求路径：/api/teams/delete
  - 请求方法：post
  - 请求参数：id
  - 返回数据：{ code: 0, data: { message: "删除成功" } }
  - 说明：逻辑删除（del = 1）

### 商单接口

- 获取全部商单（用于前端选择器）🆕
  - 请求路径：/api/orders/all
  - 请求方法：GET
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | keyword | string | 否 | 搜索关键词，支持商单名称或甲方名称模糊搜索 |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": [
        {
          "id": 1,
          "name": "商单名称",
          "client_name": "甲方名称",
          "status": 0,
          "leader_id": 1
        }
      ]
    }
    ```
  - 说明：不分页，返回所有商单，仅包含选择器所需字段

- 获取商单列表（分页）
  - 请求路径：/api/orders/list
  - 请求方法：GET
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | status | number | 否 | 商单状态：0-待分配，1-已分配，2-进行中，3-待交付，4-已完成，5-已超时，6-待提交 |
    | leader_id | number | 否 | 负责人 ID |
    | page | number | 否 | 页码，默认 1 |
    | pageSize | number | 否 | 每页数量，默认 10 |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "list": [商单列表],
        "pagination": {
          "page": 1,
          "pageSize": 10,
          "total": 100,
          "totalPages": 10
        }
      }
    }
    ```

- 获取商单详情
  - 请求路径：/api/orders/detail
  - 请求方法：GET
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | id | number | 是 | 商单 ID |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "id": 1,
        "name": "商单名称",
        "leader_id": 1,
        "client_name": "甲方名称",
        "prepaid_amount": 0.00,
        "total_amount": 0.00,
        "description": "描述",
        "images": ["图片 URL 列表"],
        "delivery_nodes": "交付节点",
        "deadline": "2026-03-25 12:49:00",
        "status": 0,
        "create_time": "2026-03-05 12:49:08",
        "update_time": "2026-03-05 12:49:15"
      }
    }
    ```

- 创建商单
  - 请求路径：/api/orders/create
  - 请求方法：POST
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | name | string | 是 | 商单名称 |
    | leader_id | number | 否 | 负责人 ID |
    | client_name | string | 否 | 甲方名称 |
    | prepaid_amount | number | 否 | 预付金额，默认 0 |
    | total_amount | number | 否 | 总付金额，默认 0 |
    | description | string | 否 | 描述 |
    | images | array | 否 | 图片 URL 列表 |
    | delivery_nodes | string/array | 否 | 交付节点 |
    | deadline | string | 否 | 截止时间 (ISO 格式) |
    | status | number | 否 | 状态，默认 0 |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "message": "创建成功"
      }
    }
    ```

- 更新商单
  - 请求路径：/api/orders/update
  - 请求方法：POST
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | id | number | 是 | 商单 ID |
    | name | string | 否 | 商单名称 |
    | leader_id | number | 否 | 负责人 ID |
    | client_name | string | 否 | 甲方名称 |
    | prepaid_amount | number | 否 | 预付金额 |
    | total_amount | number | 否 | 总付金额 |
    | description | string | 否 | 描述 |
    | images | array | 否 | 图片 URL 列表 |
    | delivery_nodes | string/array | 否 | 交付节点 |
    | deadline | string | 否 | 截止时间 |
    | status | number | 否 | 状态 |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "message": "更新成功"
      }
    }
    ```

- 删除商单
  - 请求路径：/api/orders/delete
  - 请求方法：POST
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | id | number | 是 | 商单 ID |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "message": "删除成功"
      }
    }
    ```
  - 说明：逻辑删除（del = 1）

### 任务接口

- 获取任务列表
  - 请求路径：/api/tasks/list
  - 请求方法：GET
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | status | number | 否 | 任务状态：0-待分配，1-已分配，2-进行中，3-待交付，4-已完成，5-已超时 |
    | team_id | number | 否 | 所属团队 ID |
    | order_id | number | 否 | 所属商单 ID |
    | leader_id | number | 否 | 负责人 ID |
    | page | number | 否 | 页码，默认 1 |
    | pageSize | number | 否 | 每页数量，默认 10 |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "list": [任务列表],
        "pagination": {
          "page": 1,
          "pageSize": 10,
          "total": 100,
          "totalPages": 10
        }
      }
    }
    ```
  - 说明：普通用户只能查看自己，管理员可查看所有用户

- 获取任务详情
  - 请求路径：/api/tasks/detail
  - 请求方法：GET
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | id | number | 是 | 任务 ID |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "id": 1,
        "title": "任务标题",
        "description": "任务描述",
        "creator_id": 1,
        "creator_name": "创建人",
        "leader_id": 2,
        "team_id": 1,
        "order_id": 1,
        "order_name": "关联商单名称",
        "deadline": "2026-03-25 12:49:00",
        "status": 2,
        "review_status": 1,
        "submissions": [提交记录列表]
      }
    }
    ```
  - 说明：`review_status`：0-未提交，1-待审核，2-已通过，3-已驳回

- 创建任务
  - 请求路径：/api/tasks/create
  - 请求方法：POST
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | title | string | 是 | 任务标题 |
    | description | string | 否 | 任务描述 |
    | leader_id | number | 否 | 负责人 ID |
    | team_id | number | 否 | 所属团队 ID |
    | order_id | number | 否 | 所属商单 ID |
    | deadline | string | 否 | 截止时间 (ISO 格式) |
    | status | number | 否 | 任务状态，默认 0 |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "message": "创建成功"
      }
    }
    ```

- 更新任务
  - 请求路径：/api/tasks/update
  - 请求方法：POST
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | id | number | 是 | 任务 ID |
    | title | string | 否 | 任务标题 |
    | description | string | 否 | 任务描述 |
    | leader_id | number | 否 | 负责人 ID |
    | team_id | number | 否 | 所属团队 ID |
    | status | number | 否 | 任务状态 |
    | deadline | string | 否 | 截止时间 |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "message": "更新成功"
      }
    }
    ```

- 提交任务 🆕
  - 请求路径：/api/tasks/submit
  - 请求方法：POST
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | task_id | number | 是 | 任务 ID |
    | content | string | 否 | 提交内容描述 |
    | attachments | array | 否 | 附件 URL 列表 |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "message": "提交成功，等待审核"
      }
    }
    ```
  - 说明：提交后任务 `review_status` 变为 1（待审核）

- 审核任务 🆕
  - 请求路径：/api/tasks/review
  - 请求方法：POST
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | task_id | number | 是 | 任务 ID |
    | status | number | 是 | 审核结果：1-通过，2-驳回 |
    | comment | string | 否 | 审核意见 |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "message": "审核通过"
      }
    }
    ```
  - 说明：
    - 审核通过后 `review_status=2`
    - 审核驳回后 `review_status=3`
    - 当商单下所有任务都审核通过时，商单状态自动变为 `6`（待提交）

- 获取提交记录列表 🆕
  - 请求路径：/api/tasks/submission/list
  - 请求方法：GET
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | task_id | number | 是 | 任务 ID |
    | status | number | 否 | 审核状态：0-待审核，1-通过，2-驳回 |
    | page | number | 否 | 页码，默认 1 |
    | pageSize | number | 否 | 每页数量，默认 10 |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "list": [
          {
            "id": 1,
            "task_id": 1,
            "submitter_id": 2,
            "submitter_name": "张三",
            "content": "已完成任务",
            "attachments": ["url1", "url2"],
            "status": 1,
            "reviewer_id": 1,
            "reviewer_name": "管理员",
            "review_comment": "审核通过",
            "review_time": "2026-03-05 15:00:00",
            "create_time": "2026-03-05 14:30:00"
          }
        ],
        "pagination": {
          "page": 1,
          "pageSize": 10,
          "total": 1,
          "totalPages": 1
        }
      }
    }
    ```

- 分配任务
  - 请求路径：/api/tasks/assign
  - 请求方法：POST
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | id | number | 是 | 任务 ID |
    | leader_id | number | 是 | 负责人 ID |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "message": "分配成功"
      }
    }
    ```

- 删除任务
  - 请求路径：/api/tasks/delete
  - 请求方法：POST
  - 请求参数：
    | 参数名 | 类型 | 必填 | 说明 |
    |--------|------|------|------|
    | id | number | 是 | 任务 ID |
  - 返回数据：
    ```json
    {
      "code": 0,
      "data": {
        "message": "删除成功"
      }
    }
    ```
  - 说明：逻辑删除（del = 1）

### 上传接口

- 上传图片
  - 请求路径：/api/upload
  - 请求方法：post
  - 请求参数：file(文件字段)
  - 返回数据：{ code: 0, data: { url: "文件访问地址" } }