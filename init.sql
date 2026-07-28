-- ============================================================
-- 医院门诊挂号管理系统 数据库脚本
-- 数据库: hospital  字符集: utf8mb4
-- 用法: mysql -uroot -p < init.sql
-- 用户名: root  密码: 123456
-- ============================================================

DROP DATABASE IF EXISTS `hospital`;
CREATE DATABASE `hospital` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `hospital`;

-- ----------------------------
-- 科室表
-- ----------------------------
DROP TABLE IF EXISTS `dept`;
CREATE TABLE `dept` (
  `id`         INT NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(50)   DEFAULT NULL COMMENT '科室名称',
  `location`   VARCHAR(50)   DEFAULT NULL COMMENT '所在位置',
  `phone`      VARCHAR(15)   DEFAULT NULL COMMENT '科室电话',
  `createtime` DATETIME      DEFAULT NULL,
  `updatetime` DATETIME      DEFAULT NULL,
  `version`    INT           DEFAULT 1,
  `deleted`    INT           DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `dept` VALUES
(1, '内科',     '门诊楼2层A区', '010-11111101', NOW(), NOW(), 1, 0),
(2, '外科',     '门诊楼2层B区', '010-11111102', NOW(), NOW(), 1, 0),
(3, '儿科',     '门诊楼1层C区', '010-11111103', NOW(), NOW(), 1, 0),
(4, '妇产科',   '门诊楼3层A区', '010-11111104', NOW(), NOW(), 1, 0),
(5, '急诊科',   '急诊楼1层',    '010-11111105', NOW(), NOW(), 1, 0),
(6, '骨科',     '门诊楼2层D区', '010-11111106', NOW(), NOW(), 1, 0),
(7, '眼科',     '门诊楼3层B区', '010-11111107', NOW(), NOW(), 1, 0),
(8, '口腔科',   '门诊楼3层C区', '010-11111108', NOW(), NOW(), 1, 0);

-- ----------------------------
-- 医生表
-- ----------------------------
DROP TABLE IF EXISTS `doctor`;
CREATE TABLE `doctor` (
  `id`           INT NOT NULL AUTO_INCREMENT,
  `name`         VARCHAR(50)   DEFAULT NULL COMMENT '医生姓名',
  `title`        VARCHAR(20)   DEFAULT NULL COMMENT '职称',
  `specialty`    VARCHAR(100)  DEFAULT NULL COMMENT '专长描述',
  `dept_id`      INT           DEFAULT NULL COMMENT '所属科室',
  `phone`        VARCHAR(15)   DEFAULT NULL COMMENT '联系电话',
  `schedule`     VARCHAR(200)  DEFAULT NULL COMMENT '出诊安排',
  `max_patients` INT           DEFAULT 30  COMMENT '每日最大接诊量',
  `avatar`       VARCHAR(200)  DEFAULT NULL COMMENT '头像路径',
  `createtime`   DATETIME      DEFAULT NULL,
  `updatetime`   DATETIME      DEFAULT NULL,
  `version`      INT           DEFAULT 1,
  `deleted`      INT           DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `doctor` VALUES
(1,  '张伟民', '主任医师', '心内科疾病诊治，高血压、冠心病',         1, '13900001001', '周一全天 周三上午 周五全天',          40, NULL, NOW(), NOW(), 1, 0),
(2,  '李海燕', '副主任医师', '呼吸系统疾病，慢阻肺、哮喘',           1, '13900001002', '周二全天 周四上午',                   30, NULL, NOW(), NOW(), 1, 0),
(3,  '王文博', '主治医师',   '普外科手术，腹腔镜微创',               2, '13900001003', '周一至周五全天',                     35, NULL, NOW(), NOW(), 1, 0),
(4,  '赵雪梅', '主任医师',   '小儿内科，儿童呼吸系统疾病',           3, '13900001004', '周一上午 周三全天 周五上午',          25, NULL, NOW(), NOW(), 1, 0),
(5,  '陈建国', '副主任医师', '儿童生长发育、营养指导',                3, '13900001005', '周二全天 周四上午 周六上午',          25, NULL, NOW(), NOW(), 1, 0),
(6,  '刘芳华', '主任医师',   '妇科肿瘤、内分泌',                     4, '13900001006', '周一全天 周三全天 周五上午',          30, NULL, NOW(), NOW(), 1, 0),
(7,  '孙志刚', '主治医师',   '急诊外科、创伤处理',                   5, '13900001007', '轮班制',                              50, NULL, NOW(), NOW(), 1, 0),
(8,  '周明达', '主任医师',   '骨科关节置换、运动损伤',               6, '13900001008', '周二全天 周四全天',                   20, NULL, NOW(), NOW(), 1, 0),
(9,  '吴秀丽', '副主任医师', '眼底病、青光眼、白内障',               7, '13900001009', '周一至周五上午',                     30, NULL, NOW(), NOW(), 1, 0),
(10, '郑伟强', '主治医师',   '牙体牙髓治疗、口腔修复',              8, '13900001010', '周一至周五全天',                     25, NULL, NOW(), NOW(), 1, 0);

-- ----------------------------
-- 挂号表
-- ----------------------------
DROP TABLE IF EXISTS `register`;
CREATE TABLE `register` (
  `id`              INT NOT NULL AUTO_INCREMENT,
  `patient_name`    VARCHAR(50)   DEFAULT NULL COMMENT '患者姓名',
  `patient_phone`   VARCHAR(15)   DEFAULT NULL COMMENT '患者电话',
  `patient_id_card` VARCHAR(18)   DEFAULT NULL COMMENT '患者身份证号',
  `dept_id`         INT           DEFAULT NULL COMMENT '挂号科室',
  `doctor_id`       INT           DEFAULT NULL COMMENT '挂号医生',
  `register_time`   DATETIME      DEFAULT NULL COMMENT '挂号时间',
  `sequence_no`     INT           DEFAULT NULL COMMENT '当日排队序号',
  `status`          TINYINT       DEFAULT 0  COMMENT '0待就诊 1就诊中 2已完成 3已取消',
  `fee`             DECIMAL(8,2)  DEFAULT NULL COMMENT '挂号费',
  `remark`          VARCHAR(200)  DEFAULT NULL COMMENT '症状简述',
  `operator_id`     INT           DEFAULT NULL COMMENT '操作员ID（挂号员）',
  `createtime`      DATETIME      DEFAULT NULL,
  `updatetime`      DATETIME      DEFAULT NULL,
  `version`         INT           DEFAULT 1,
  `deleted`         INT           DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `register` VALUES
(1, '王建国', '13800000001', '110101197505082015', 1, 1,  '2026-06-25 08:15:00', 1, 2, 15.00, '胸闷气短一周',  1, NOW(), NOW(), 1, 0),
(2, '赵小红', '13800000002', '110101198210123026', 1, 2,  '2026-06-25 08:22:00', 2, 2, 15.00, '咳嗽发热三天',  1, NOW(), NOW(), 1, 0),
(3, '刘小明', '13800000003', '110101201803154037', 3, 4,  '2026-06-25 08:30:00', 1, 2, 20.00, '反复发烧',      1, NOW(), NOW(), 1, 0),
(4, '李秀英', '13800000004', '110101196508226048', 4, 6,  '2026-06-25 08:45:00', 1, 0, 20.00, '常规妇科检查',  1, NOW(), NOW(), 1, 0),
(5, '陈大力', '13800000005', '110101199010075059', 2, 3,  '2026-06-25 09:10:00', 1, 1, 15.00, '腹部疼痛',      1, NOW(), NOW(), 1, 0),
(6, '马晓华', '13800000006', '110101198812116060', 5, 7,  '2026-06-25 09:25:00', 1, 2, 25.00, '摔伤左臂',      1, NOW(), NOW(), 1, 0),
(7, '张三妹', '13800000007', '110101199505237071', 6, 8,  '2026-06-25 10:00:00', 1, 0, 15.00, '膝盖疼痛半年',  1, NOW(), NOW(), 1, 0),
(8, '黄国栋', '13800000008', '110101197812018082', 7, 9,  '2026-06-25 10:15:00', 1, 0, 15.00, '视力模糊',      1, NOW(), NOW(), 1, 0);

-- ----------------------------
-- 用户表（职工登录）
-- ----------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user` (
  `id`         INT NOT NULL AUTO_INCREMENT,
  `name`       VARCHAR(50)   DEFAULT NULL COMMENT '用户名（登录用）',
  `password`   VARCHAR(100)  DEFAULT NULL COMMENT '密码',
  `real_name`  VARCHAR(50)   DEFAULT NULL COMMENT '真实姓名',
  `phone`      VARCHAR(15)   DEFAULT NULL,
  `sex`        INT           DEFAULT NULL COMMENT '0男 1女',
  `role_id`    INT           DEFAULT NULL COMMENT '角色ID',
  `dept_id`    INT           DEFAULT NULL COMMENT '所属科室',
  `createtime` DATETIME      DEFAULT NULL,
  `updatetime` DATETIME      DEFAULT NULL,
  `version`    INT           DEFAULT 1,
  `deleted`    INT           DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `user` VALUES
(1, 'admin',  '123456', '系统管理员', '13800000000', 0, 1, NULL, NOW(), NOW(), 1, 0),
(2, 'ghy01',  '123456', '挂号员甲',   '13800000011', 1, 2, NULL, NOW(), NOW(), 1, 0),
(3, 'ghy02',  '123456', '挂号员乙',   '13800000012', 0, 2, NULL, NOW(), NOW(), 1, 0),
(4, 'doc01',  '123456', '张伟民',     '13900001001', 0, 3, 1,    NOW(), NOW(), 1, 0),
(5, 'doc02',  '123456', '李海燕',     '13900001002', 1, 3, 1,    NOW(), NOW(), 1, 0),
(6, 'doc03',  '123456', '王文博',     '13900001003', 0, 3, 2,    NOW(), NOW(), 1, 0);

-- ----------------------------
-- 角色表
-- ----------------------------
DROP TABLE IF EXISTS `role`;
CREATE TABLE `role` (
  `id`    INT NOT NULL AUTO_INCREMENT,
  `name`  VARCHAR(50)  DEFAULT NULL COMMENT '角色名称',
  `perms` VARCHAR(255) DEFAULT NULL COMMENT '权限串（逗号分隔）',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `role` VALUES
(1, '管理员', 'user:*,dept:*,doctor:*,reg:*'),
(2, '挂号员', 'dept:list,doctor:list,reg:*'),
(3, '医生',   'reg:list,reg:toEdit,reg:edit');
