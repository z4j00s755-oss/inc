# 实验6:Spring Boot + Shiro 安全管理

企业后台管理系统 —— 身份认证 + 角色授权。

## 技术栈

| 层 | 技术 |
|---|---|
| JDK | 17 |
| 框架 | Spring Boot 3.2.5 |
| 安全 | Apache Shiro 2.0.2(Jakarta 原生,兼容 SB3) |
| 持久化 | Spring Data JPA + Hibernate 6 |
| 视图 | Thymeleaf 6 + 自定义 ShiroDialect |
| 前端 | Bootstrap 5.3 + Bootstrap Icons + jQuery(webjars,离线可用)+ CSS3 动画 |
| 数据库 | MySQL 8 |

## 环境准备

1. **JDK 17**:IDEA → `File → Project Structure → SDKs → +` 添加 JDK 17(或首次打开项目时点 Download JDK 17)。
2. **MySQL 8**:确保服务已启动,root 可登录。
3. **Maven**:无需单独安装,IDEA 内置 bundled Maven 即可。

## 运行步骤

```bash
# 1. 建库建表灌数据
mysql -uroot -p < init.sql

# 2. 修改 application.yml 里的 datasource.username / password 为你的 MySQL 账号

# 3. 启动(二选一)
#   IDEA:打开项目 → 等待 Maven import → 运行 EmpApplication 主类
#   终端:./mvnw spring-boot:run   (首次会自动下载 Maven)
```

访问 http://localhost:8080/ → 自动跳转登录页。

## 默认账号(密码均为 `123456`)

| 账号 | 角色 | 权限范围 |
|---|---|---|
| admin | 管理员 | 员工/部门/角色 全部权限 |
| 李月 | 财务部经理 | 员工列表/查看/编辑(仅本部门) |
| 王默 | 研发部经理 | 同上 |
| 张丽 | 普通员工 | 员工列表(仅本部门) |

## 功能与实验步骤对照

- 步骤4 `LoginHandlerInterceptor` + 步骤5 `WebMvcConfig`:登录拦截器与路由器
- 步骤6 `MyRealm`:身份认证(`doGetAuthenticationInfo`)+ 角色授权(`doGetAuthorizationInfo`)
- 步骤7 `ShiroConfig`:Realm / 过滤链(`ShiroFilterChainDefinition`)/ `ShiroDialect` / 密码加密规则
- 步骤8 `DepartController`:增改删部门时同步维护「XX经理」角色
- 步骤9 `EmployeeController.list`:管理员看全部,部门经理/普通员工仅看本部门
- 步骤10 登录/登出/未授权页面
- 步骤11 `RolesController`:角色 CRUD + 权限中文描述
- 步骤12 前端 `shiro:hasPermission` 标签授权(自定义 ShiroDialect 解析)
- 步骤13 公共顶/侧栏 + `<main role="main">`

## 目录结构

```
src/main/java/com/exp/
├── EmpApplication.java          启动类
├── config/                      Shiro/拦截器/方言 配置
├── exception/                   全局异常处理(未授权跳转)
├── pojo/                        JPA 实体
├── repository/                  JpaRepository
├── service/ + impl/             业务层
├── controller/                  控制器
└── util/                        PageUtil 分页工具
src/main/resources/
├── application.yml
├── static/css|js                样式与脚本(含动画)
└── templates/                   Thymeleaf 页面
```
