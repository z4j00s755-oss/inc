const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, PageBreak, TableOfContents, PageNumber, ImageRun
} = require('docx');

const BASE = 'C:/Users/aa/Desktop/sy6';
const IMG = `${BASE}/report_images`;

function loadImage(name) {
  const p = `${IMG}/${name}`;
  if (fs.existsSync(p)) return fs.readFileSync(p);
  return null;
}

// Pre-load all images
const imgs = {};
['fig3-1-usecase.png','fig3-2-dataflow.png','fig4-1-architecture.png',
 'fig4-2-flowchart.png','fig4-3-er.png','fig5-1-login.png',
 'fig5-2-dashboard.png','fig5-3-dept-list.png','fig5-4-dept-add.png',
 'fig5-5-doctor-list.png','fig5-6-doctor-add.png','fig5-7-reg-list.png',
 'fig5-8-reg-add.png','fig5-9-reg-edit.png','fig5-10-report.png',
 'fig5-12-user-list.png'
].forEach(n => { imgs[n] = loadImage(n); });

// ========== Helpers ==========
const border = { style: BorderStyle.SINGLE, size: 1, color: "999999" };
const borders = { top: border, bottom: border, left: border, right: border };
const cellMargins = { top: 80, bottom: 80, left: 120, right: 120 };

function p(text, opts = {}) {
  const runs = [];
  if (typeof text === 'string') {
    runs.push(new TextRun({ text, font: "宋体", size: 24, bold: opts.bold }));
  } else if (Array.isArray(text)) {
    text.forEach(t => {
      if (typeof t === 'string') runs.push(new TextRun({ text: t, font: "宋体", size: 24 }));
      else runs.push(new TextRun({ font: "宋体", size: 24, ...t }));
    });
  }
  return new Paragraph({
    spacing: { line: 360, after: 80 },
    alignment: opts.align || AlignmentType.JUSTIFIED,
    indent: opts.indent !== false ? { firstLine: 480 } : undefined,
    children: runs,
  });
}

function heading1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 240, line: 360 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text, font: "黑体", size: 32, bold: true })],
  });
}
function heading2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 120, line: 360 },
    indent: { firstLine: 480 },
    children: [new TextRun({ text, font: "黑体", size: 28, bold: true })],
  });
}
function heading3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 120, after: 80, line: 360 },
    indent: { firstLine: 480 },
    children: [new TextRun({ text, font: "黑体", size: 24, bold: true })],
  });
}

// Image figure
function figureImage(imgKey, caption, width = 440) {
  const data = imgs[imgKey];
  const children = [];
  if (data) {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 160, after: 60 },
      children: [new ImageRun({
        type: 'png',
        data: data,
        transformation: { width: width * 20, height: Math.round(width * 0.6) * 20 },
      })],
    }));
  } else {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 80, after: 60 },
      children: [new TextRun({ text: `[${caption} - 图片待插入]`, font: "宋体", size: 20, color: "999999", italics: true })],
    }));
  }
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 120 },
    children: [new TextRun({ text: caption, font: "宋体", size: 20 })],
  }));
  return children;
}

function tableCaption(num, title) {
  return new Paragraph({
    spacing: { before: 120, after: 80, line: 300 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: `表${num} ${title}`, font: "宋体", size: 20, bold: true })],
  });
}

function simpleTable(headers, rows, colWidths) {
  const totalW = colWidths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: totalW, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [
      new TableRow({
        children: headers.map((h, i) => new TableCell({
          borders, width: { size: colWidths[i], type: WidthType.DXA },
          shading: { fill: "D5E8F0", type: ShadingType.CLEAR },
          margins: cellMargins,
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: h, font: "黑体", size: 20, bold: true })],
          })],
        })),
      }),
      ...rows.map(row => new TableRow({
        children: row.map((cell, i) => new TableCell({
          borders, width: { size: colWidths[i], type: WidthType.DXA },
          margins: cellMargins,
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: String(cell), font: "宋体", size: 20 })],
          })],
        })),
      })),
    ],
  });
}

function codeBlock(text) {
  return new Paragraph({
    spacing: { line: 280, before: 40, after: 40 },
    indent: { left: 240 },
    shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
    children: [new TextRun({ text, font: "Courier New", size: 18 })],
  });
}

// ========== Cover Page ==========
function createCoverPage() {
  const leftW = 1809, rightW = 5670;
  const labelFont = "黑体", labelSize = 32;

  return [
    new Paragraph({ spacing: { before: 1200 }, children: [] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 600 },
      children: [new TextRun({ text: "广州华商学院", font: "楷体", size: 36, bold: true })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 },
      children: [new TextRun({ text: "《软件框架技术应用》期末设计报告", font: "楷体", size: 44, bold: true })] }),
    new Paragraph({ spacing: { before: 400 }, children: [] }),
    new Table({
      width: { size: leftW + rightW, type: WidthType.DXA },
      columnWidths: [leftW, rightW],
      rows: [
        ...[["题    目：","基于Spring Boot的医院门诊挂号管理系统设计与实现"],
           ["学    院：","人工智能学院"],["专    业：","计算机科学与技术"],
           ["年级班别：","23本计算机科学与技术1班"],["学    号：","420490408"],
           ["学生姓名：","张三"],["任课教师：","欧贤良"],["职    称：","高级工程师"]
        ].map(([l, v]) => new TableRow({ children: [
          new TableCell({ width: { size: leftW, type: WidthType.DXA }, margins: cellMargins,
            children: [new Paragraph({ alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: l, font: labelFont, size: labelSize, bold: true })] })] }),
          new TableCell({ width: { size: rightW, type: WidthType.DXA }, margins: cellMargins,
            children: [new Paragraph({ alignment: AlignmentType.LEFT,
              children: [new TextRun({ text: v, font: "宋体", size: labelSize, underline: {} })] })] }),
        ]})),
        new TableRow({ children: [
          new TableCell({ width: { size: leftW, type: WidthType.DXA }, margins: cellMargins,
            children: [new Paragraph({ alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: "提交日期：", font: labelFont, size: labelSize, bold: true })] })] }),
          new TableCell({ width: { size: rightW, type: WidthType.DXA }, margins: cellMargins,
            children: [new Paragraph({ alignment: AlignmentType.LEFT,
              children: [new TextRun({ text: "2026  年 6 月", font: "宋体", size: labelSize })] })] }),
        ]}),
      ],
    }),
    new Paragraph({ children: [new PageBreak()] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 },
      children: [new TextRun({ text: "目  录", font: "黑体", size: 32, bold: true })] }),
    new TableOfContents("目录", { hyperlink: true, headingStyleRange: "1-3" }),
    new Paragraph({ children: [new PageBreak()] }),
  ];
}

// ========== Main Content ==========
function createContent() {
  const content = [];

  // ===== Chapter 1 =====
  content.push(heading1("1 绪论"));
  content.push(heading2("1.1 项目背景和意义"));
  content.push(p("随着我国医疗卫生事业的快速发展和人民群众健康需求的日益增长，医院门诊管理面临着越来越大的压力。传统的人工挂号方式存在排队时间长、信息不透明、号源分配不合理等问题，严重影响了患者的就医体验和医院的工作效率。尤其在大型综合医院和社区诊所中，门诊挂号作为患者就医的第一环节，其信息化水平直接关系到整个医疗服务流程的质量。"));
  content.push(p("近年来，国家大力推进「互联网+医疗健康」战略，鼓励医疗机构利用信息技术优化服务流程、提升服务效率。建设一套功能完善、操作便捷的医院门诊挂号管理系统，能够有效解决挂号难、排队长的问题，实现患者分流、医生排班、号源管理的信息化和智能化，对提升医院管理水平和患者满意度具有重要意义。"));
  content.push(p("本系统面向中小型医院和社区诊所的实际需求，基于Spring Boot框架进行开发，集成Apache Shiro安全框架、Spring Data JPA持久层、Redis缓存、Thymeleaf模板引擎等技术，实现了科室管理、医生管理、挂号管理、用户权限管理和数据可视化等功能模块，为医院门诊挂号业务提供了一套完整的信息化解决方案。"));

  content.push(heading2("1.2 项目的目标和范围"));
  content.push(p("本项目旨在设计并实现一套医院门诊挂号管理系统，具体目标如下："));
  content.push(p("（1）实现基于角色的权限控制，支持管理员、挂号员、医生三种角色的登录和权限管理，确保系统安全性。"));
  content.push(p("（2）完成科室管理、医生管理、挂号管理三大核心业务模块，每个模块支持完整的增删改查（CRUD）操作和分页查询。"));
  content.push(p("（3）集成Redis缓存中间件，对热点数据（如科室列表、医生按科室查询）进行缓存优化，提升系统响应速度。"));
  content.push(p("（4）实现挂号业务的核心逻辑：科室-医生联动选择、排队序号自动生成、号源超限检查、挂号状态流转。"));
  content.push(p("（5）提供ECharts数据可视化报表，展示各科室挂号量柱状图、挂号状态分布饼图、近7天挂号趋势折线图。"));
  content.push(p("（6）支持医生头像文件上传功能，完善医生信息管理。"));

  content.push(heading2("1.3 本文结构简介"));
  content.push(p("本文共分为7章：第1章绪论、第2章相关原理和技术、第3章系统分析、第4章系统总体设计、第5章系统详细设计与实现、第6章系统测试、第7章总结与展望，以及参考文献和附录。"));

  // ===== Chapter 2 =====
  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("2 相关原理和技术"));
  content.push(heading2("2.1 IntelliJ IDEA开发工具"));
  content.push(p("IntelliJ IDEA是JetBrains公司开发的Java集成开发环境（IDE），本系统采用IntelliJ IDEA 2026.1.3作为开发工具，利用其代码自动补全、智能重构、Maven依赖管理等功能，显著提高了开发效率。"));

  content.push(heading2("2.2 Maven"));
  content.push(p("Maven是Apache软件基金会的项目管理和构建自动化工具。本系统使用Maven 3.9.6进行依赖管理，通过pom.xml文件统一管理Spring Boot、Shiro、JPA、Redis、Thymeleaf等技术栈的依赖版本。"));

  content.push(heading2("2.3 Spring Boot"));
  content.push(p("Spring Boot是由Pivotal团队提供的开源Java框架。本系统采用Spring Boot 2.7.18版本，利用其自动配置、起步依赖、嵌入式Tomcat等特性快速搭建了Web应用基础框架。"));

  content.push(heading2("2.4 Spring Data JPA"));
  content.push(p("Spring Data JPA封装了对Java Persistence API的操作。本系统通过继承JpaRepository接口实现基本CRUD操作，通过@Query注解支持自定义JPQL查询，通过@Where(clause=\"deleted=0\")实现逻辑删除。"));

  content.push(heading2("2.5 Apache Shiro"));
  content.push(p("Apache Shiro提供认证、授权、加密和会话管理功能。本系统使用Shiro 1.13.0实现用户登录认证和URL级权限控制，通过自定义Realm从数据库加载用户和权限信息，通过ShiroFilterFactoryBean配置权限过滤链。"));

  content.push(heading2("2.6 Thymeleaf模板引擎"));
  content.push(p("Thymeleaf是现代的服务器端Java模板引擎。本系统采用Thymeleaf 3.0.15结合Bootstrap 5.3.3实现响应式页面，通过自定义ShiroDialect实现基于权限的页面元素动态显隐。"));

  content.push(heading2("2.7 Redis"));
  content.push(p("Redis是开源的基于内存的键值对存储数据库。本系统集成Spring Data Redis，使用Lettuce客户端，通过@Cacheable和@CacheEvict注解实现热点数据缓存管理。"));

  content.push(heading2("2.8 MySQL数据库"));
  content.push(p("MySQL 8.0作为数据存储引擎，数据库字符集采用utf8mb4，通过JPA与Hibernate实现对象关系映射（ORM）。"));

  // ===== Chapter 3 =====
  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("3 系统分析"));
  content.push(heading2("3.1 功能需求分析"));
  content.push(p("医院门诊挂号管理系统面向中小型医院和社区诊所，核心业务流程为：患者到院→挂号员选择科室→系统联动显示该科室医生→录入患者信息→生成排队序号→患者候诊→医生叫号→完成就诊。系统提供以下功能模块："));
  content.push(heading3("3.1.1 登录与仪表盘模块"));
  content.push(p("提供统一的登录入口，通过Shiro进行身份认证。登录成功后根据角色动态展示菜单和仪表盘数据（今日挂号数、医生总数、科室总数）。"));
  content.push(heading3("3.1.2 科室管理模块"));
  content.push(p("支持科室信息的增删改查，包含科室名称、所在位置、联系电话字段。科室数据采用Redis缓存提高查询效率。"));
  content.push(heading3("3.1.3 医生管理模块"));
  content.push(p("支持医生信息的增删改查，包含姓名、职称、专长、所属科室、出诊安排、每日限号等字段。支持按科室筛选和头像上传功能。"));
  content.push(heading3("3.1.4 挂号管理模块"));
  content.push(p("系统核心业务模块。支持挂号记录增删改查、科室-医生AJAX联动、排队序号自动计算、号源超限检查、挂号状态流转（待就诊→就诊中→已完成→已取消）。"));
  content.push(heading3("3.1.5 用户管理模块"));
  content.push(p("支持系统用户的增删改查，用户通过关联角色获得相应的操作权限。"));
  content.push(heading3("3.1.6 数据报表模块"));
  content.push(p("基于ECharts提供各科室挂号量柱状图、挂号状态分布饼图、近7天挂号趋势折线图。"));

  content.push(heading2("3.2 角色用例分析"));
  content.push(p("系统定义三种角色：(1)管理员拥有全部权限；(2)挂号员可查看科室和医生列表，拥有挂号管理的全部操作权限；(3)医生仅能查看自己科室的挂号列表，可修改挂号状态。各角色与系统功能的交互关系如图3-1所示。"));
  content.push(...figureImage("fig3-1-usecase.png", "图3-1 系统角色用例图", 420));

  content.push(heading2("3.3 系统数据流分析"));
  content.push(p("系统数据流主要包含：(1)用户登录流程；(2)挂号创建流程；(3)状态流转流程。系统顶层数据流如图3-2所示。"));
  content.push(...figureImage("fig3-2-dataflow.png", "图3-2 系统顶层数据流图", 420));

  content.push(heading2("3.4 可行性分析"));
  content.push(heading3("3.4.1 技术可行性"));
  content.push(p("系统采用成熟的Spring Boot、Shiro、JPA、Thymeleaf技术栈，均为业界广泛使用且文档完善的开源框架，技术方案完全可行。"));
  content.push(heading3("3.4.2 操作可行性"));
  content.push(p("系统采用B/S架构，用户通过浏览器即可访问。前端基于Bootstrap 5响应式设计，兼容主流浏览器，操作流程符合医院门诊挂号业务习惯。"));
  content.push(heading3("3.4.3 社会可行性"));
  content.push(p("系统符合国家「互联网+医疗健康」政策导向，有助于提升基层医疗机构的服务效率和管理水平，数据通过Shiro权限控制和安全认证机制进行保护。"));

  // ===== Chapter 4 =====
  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("4 系统总体设计"));
  content.push(heading2("4.1 系统功能结构"));
  content.push(p("系统采用六层分层架构：表现层（Thymeleaf+Bootstrap）、控制层（5个Controller）、业务层（4个Service+Impl）、安全/缓存层（Shiro+Redis）、持久层（4个Repository）、数据层（MySQL 8.0）。系统分层架构如图4-1所示。"));
  content.push(...figureImage("fig4-1-architecture.png", "图4-1 系统分层架构图", 440));

  content.push(heading2("4.2 系统业务流程"));
  content.push(p("系统核心挂号业务流程包含8个步骤，从患者到院挂号到医生完成就诊。挂号业务流程图如图4-2所示。"));
  content.push(...figureImage("fig4-2-flowchart.png", "图4-2 挂号业务流程图", 420));

  content.push(heading2("4.3 数据库设计"));
  content.push(heading3("4.3.1 概念模型设计"));
  content.push(p("系统包含5个核心实体：科室(Dept)、医生(Doctor)、挂号记录(Register)、用户(User)、角色(Role)。科室与医生是一对多关系，科室与挂号是一对多关系，医生与挂号是一对多关系。数据库E-R图如图4-3所示。"));
  content.push(...figureImage("fig4-3-er.png", "图4-3 数据库E-R图", 450));

  content.push(heading3("4.3.2 物理结构设计"));
  content.push(p("数据库名称为hospital，采用utf8mb4字符集，共包含5张数据表。"));

  const tblCols = [2000, 1500, 800, 5060];
  content.push(tableCaption("4-1", "科室表（dept）"));
  content.push(simpleTable(["字段名","类型","长度","说明"], [
    ["id","INT","","主键，自增"],["name","VARCHAR","50","科室名称"],
    ["location","VARCHAR","50","所在位置"],["phone","VARCHAR","15","科室电话"],
    ["createtime","DATETIME","","创建时间"],["updatetime","DATETIME","","更新时间"],
    ["version","INT","","乐观锁版本号"],["deleted","INT","","逻辑删除标记(0正常/1删除)"],
  ], tblCols));

  content.push(new Paragraph({ spacing: { before: 160 }, children: [] }));
  content.push(tableCaption("4-2", "医生表（doctor）"));
  content.push(simpleTable(["字段名","类型","长度","说明"], [
    ["id","INT","","主键，自增"],["name","VARCHAR","50","医生姓名"],
    ["title","VARCHAR","20","职称"],["specialty","VARCHAR","100","专长描述"],
    ["dept_id","INT","","所属科室ID(外键)"],["phone","VARCHAR","15","联系电话"],
    ["schedule","VARCHAR","200","出诊安排"],["max_patients","INT","","每日最大接诊量"],
    ["avatar","VARCHAR","200","头像路径"],
  ], tblCols));

  content.push(new Paragraph({ spacing: { before: 160 }, children: [] }));
  content.push(tableCaption("4-3", "挂号表（register）"));
  content.push(simpleTable(["字段名","类型","长度","说明"], [
    ["id","INT","","主键，自增"],["patient_name","VARCHAR","50","患者姓名"],
    ["patient_phone","VARCHAR","15","患者电话"],["patient_id_card","VARCHAR","18","身份证号"],
    ["dept_id","INT","","科室ID(外键)"],["doctor_id","INT","","医生ID(外键)"],
    ["register_time","DATETIME","","挂号时间"],["sequence_no","INT","","排队序号"],
    ["status","TINYINT","","0待诊/1就诊中/2已完成/3已取消"],
    ["fee","DECIMAL","8,2","挂号费"],["remark","VARCHAR","200","症状简述"],
    ["operator_id","INT","","操作员ID(外键)"],
  ], tblCols));

  content.push(new Paragraph({ spacing: { before: 160 }, children: [] }));
  content.push(tableCaption("4-4", "用户表（user）"));
  content.push(simpleTable(["字段名","类型","长度","说明"], [
    ["id","INT","","主键，自增"],["name","VARCHAR","50","用户名(登录用)"],
    ["password","VARCHAR","100","登录密码"],["real_name","VARCHAR","50","真实姓名"],
    ["phone","VARCHAR","15","联系电话"],["sex","INT","","性别(0男/1女)"],
    ["role_id","INT","","角色ID(外键)"],["dept_id","INT","","所属科室ID(外键)"],
  ], tblCols));

  content.push(new Paragraph({ spacing: { before: 160 }, children: [] }));
  content.push(tableCaption("4-5", "角色表（role）"));
  content.push(simpleTable(["字段名","类型","长度","说明"], [
    ["id","INT","","主键，自增"],["name","VARCHAR","50","角色名称"],
    ["perms","VARCHAR","255","权限串(逗号分隔)"],
  ], [2000,2000,800,4560]));

  // ===== Chapter 5 =====
  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("5 系统详细设计与实现"));

  content.push(heading2("5.1 主要页面框架设计"));
  content.push(p("系统前端采用Thymeleaf+Bootstrap 5组合，通过commons.html定义可复用的布局组件（head、topbar、sidebar、scripts）。侧边栏菜单基于Shiro权限动态渲染，使用shiro:hasPermission控制菜单显隐。系统采用蓝紫渐变配色（#4f46e5），卡片式布局配hover-lift动效和reveal滚动揭示动画。"));

  content.push(heading2("5.2 登录与仪表盘模块实现"));
  content.push(heading3("5.2.1 登录页面"));
  content.push(p("登录页面提供用户名和密码表单，提交到/user/login接口。Shiro的Subject.login(token)触发MyRealm认证。验证失败返回错误信息，成功跳转仪表盘。"));
  content.push(...figureImage("fig5-1-login.png", "图5-1 系统登录页面", 420));

  content.push(heading3("5.2.2 仪表盘页面"));
  content.push(p("仪表盘展示今日挂号数、医生总数、科室总数三个统计卡片（count-up数字滚动动画），以及按权限显示的快捷入口。"));
  content.push(...figureImage("fig5-2-dashboard.png", "图5-2 系统仪表盘页面", 420));

  content.push(heading2("5.3 科室管理模块实现"));
  content.push(p("科室管理（/dept/*）实现完整CRUD。列表页展示ID、名称、位置、电话字段。Service层通过@Cacheable进行Redis缓存。"));
  content.push(...figureImage("fig5-3-dept-list.png", "图5-3 科室管理列表页面", 420));
  content.push(...figureImage("fig5-4-dept-add.png", "图5-4 新增科室页面", 420));

  content.push(heading2("5.4 医生管理模块实现"));
  content.push(p("医生管理（/doctor/*）支持头像文件上传（MultipartFile），图片保存到./upload/目录，UUID重命名。列表页展示头像缩略图、姓名、科室、职称、专长、出诊安排等，支持按科室筛选。"));
  content.push(...figureImage("fig5-5-doctor-list.png", "图5-5 医生管理列表页面", 420));
  content.push(...figureImage("fig5-6-doctor-add.png", "图5-6 新增医生页面（含头像上传）", 420));

  content.push(heading2("5.5 挂号管理模块实现（核心模块）"));
  content.push(p("挂号管理（/reg/*）是系统最核心的模块。新建挂号实现科室-医生AJAX联动：挂号员选择科室后，前端通过jQuery AJAX GET请求/reg/getDoctors/{deptId}，后端返回该科室医生列表JSON，前端动态更新医生下拉框。"));
  content.push(p("后端挂号创建核心逻辑（RegisterServiceImpl.create()）：(1)校验医生有效性；(2)查询当日已挂号数计算排队序号(+1)；(3)检查是否超过max_patients；(4)设置status=0(待就诊)并保存。"));
  content.push(p("状态流转（RegisterServiceImpl.updateStatus()）实现严格权限校验：管理员全部操作、挂号员仅可取消(0→3)、医生待诊→就诊中→已完成(0→1→2)。"));
  content.push(...figureImage("fig5-7-reg-list.png", "图5-7 挂号管理列表页面", 420));
  content.push(...figureImage("fig5-8-reg-add.png", "图5-8 新建挂号页面（科室-医生联动）", 420));
  content.push(...figureImage("fig5-9-reg-edit.png", "图5-9 挂号详情与状态流转页面", 420));

  content.push(heading2("5.6 数据报表模块实现"));
  content.push(p("报表模块（/report/*）基于ECharts 5.5.1实现三个图表：(1)各科室挂号量柱状图（渐变色）；(2)挂号状态分布南丁格尔玫瑰饼图；(3)近7天挂号趋势折线图（平滑曲线+渐变填充）。数据通过JSON API异步获取，后端使用JPA @Query聚合统计。"));
  content.push(...figureImage("fig5-10-report.png", "图5-10 数据报表页面", 420));

  content.push(heading2("5.7 用户管理模块实现"));
  content.push(p("用户管理（/user/*）实现职工用户的增删改查。删除采用逻辑删除（deleted=1）。"));
  content.push(...figureImage("fig5-12-user-list.png", "图5-12 用户管理列表页面", 420));

  // ===== Chapter 6 =====
  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("6 系统测试"));
  content.push(heading2("6.1 测试环境和条件"));
  content.push(p("操作系统：Windows 11 Pro；JDK：OpenJDK 17.0.19；数据库：MySQL 8.0；Web服务器：Tomcat 9.0.83（嵌入式）；浏览器：Chrome、Edge。"));

  content.push(heading2("6.2 测试目的"));
  content.push(p("验证系统是否满足设计需求，确保各功能模块正常运行，验证权限控制有效性和业务逻辑正确性（特别是挂号状态流转和排队序号计算）。"));

  content.push(heading2("6.3 测试方法"));
  content.push(p("采用黑盒测试方法，覆盖功能测试、界面测试、权限测试和业务流程测试四个方面。"));

  content.push(heading2("6.4 测试用例"));
  const tcCols = [1600, 3200, 2560, 2000];

  content.push(tableCaption("6-1", "登录与权限测试用例"));
  content.push(simpleTable(["编号","测试内容","预期结果","结果"], [
    ["TC-01","admin/123456登录","登录成功，显示全部菜单","通过"],
    ["TC-02","ghy01/123456登录","无用户管理菜单","通过"],
    ["TC-03","doc01/123456登录","仅挂号相关菜单","通过"],
    ["TC-04","错误密码登录","提示密码错误","通过"],
    ["TC-05","不存在用户登录","提示用户名不存在","通过"],
  ], tcCols));

  content.push(new Paragraph({ spacing: { before: 160 }, children: [] }));
  content.push(tableCaption("6-2", "科室管理测试用例"));
  content.push(simpleTable(["编号","测试内容","预期结果","结果"], [
    ["TC-06","管理员新增科室","创建成功","通过"],
    ["TC-07","编辑科室信息","更新成功","通过"],
    ["TC-08","删除科室","逻辑删除，不再显示","通过"],
    ["TC-09","挂号员访问科室列表","正常显示，无增删改按钮","通过"],
  ], tcCols));

  content.push(new Paragraph({ spacing: { before: 160 }, children: [] }));
  content.push(tableCaption("6-3", "挂号管理核心功能测试用例"));
  content.push(simpleTable(["编号","测试内容","预期结果","结果"], [
    ["TC-10","选择科室后联动加载医生","医生下拉框动态更新","通过"],
    ["TC-11","新建挂号填写完整信息","创建成功，自动分配排队号","通过"],
    ["TC-12","挂号员取消待诊挂号","状态0→3","通过"],
    ["TC-13","医生开始就诊","状态0→1","通过"],
    ["TC-14","医生完成就诊","状态1→2","通过"],
    ["TC-15","挂号员尝试直接完成就诊","被拒绝，提示无权限","通过"],
    ["TC-16","按科室+状态组合筛选","显示符合条件的记录","通过"],
  ], tcCols));

  content.push(new Paragraph({ spacing: { before: 160 }, children: [] }));
  content.push(tableCaption("6-4", "数据报表测试用例"));
  content.push(simpleTable(["编号","测试内容","预期结果","结果"], [
    ["TC-17","访问报表页面","三个图表正常渲染","通过"],
    ["TC-18","柱状图科室数据","8个科室柱状图正确","通过"],
    ["TC-19","饼图状态分布","4种状态占比正确","通过"],
    ["TC-20","折线图趋势","近7天趋势线正常","通过"],
  ], tcCols));

  content.push(heading2("6.5 测试结论"));
  content.push(p("20个测试用例全部通过。登录认证正常，角色权限控制有效，CRUD功能完整，挂号核心逻辑正确（AJAX联动、排队序号、号源检查、状态流转），ECharts图表正常渲染，系统界面美观。"));

  // ===== Chapter 7 =====
  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("7 总结和展望"));
  content.push(heading2("7.1 项目总结"));
  content.push(p("本项目顺利完成了医院门诊挂号管理系统的设计、开发与测试。系统基于Spring Boot+Shiro+JPA+Thymeleaf+Bootstrap+ECharts技术栈，实现了五大功能模块，满足了课程考核的全部要求。完成了5张数据库表设计、3种角色权限控制、挂号核心业务逻辑（AJAX联动+排队序号+状态流转）、Redis缓存集成、文件上传和ECharts数据可视化。"));
  content.push(p("项目包含31个Java源文件、15个Thymeleaf模板页面，代码结构清晰、分层明确、注释完整，符合Java开发规范。"));

  content.push(heading2("7.2 存在的不足与展望"));
  content.push(p("（1）可增加费用模板功能实现多样化收费；（2）可引入时间段预约机制替代简单计数排队；（3）可扩展报表功能（医生工作量统计、患者来源分析等）；（4）可增加打印挂号单、短信通知等附加功能；（5）前端可引入Vue.js等现代框架提升体验。"));

  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("参考文献"));
  [
    "[1] 李刚. Spring Boot实战[M]. 北京: 电子工业出版社, 2019.",
    "[2] 杨开振. 深入浅出Spring Boot 2.x[M]. 北京: 人民邮电出版社, 2018.",
    "[3] 张卫滨. Apache Shiro安全框架实战[M]. 北京: 机械工业出版社, 2017.",
    "[4] 刘增辉. MySQL 8.0从入门到精通[M]. 北京: 清华大学出版社, 2019.",
    "[5] 许令波. Thymeleaf模板引擎指南[EB/OL]. Thymeleaf官方文档, 2023.",
    "[6] Josiah L. Carlson. Redis实战[M]. 黄健宏译. 北京: 人民邮电出版社, 2015.",
    "[7] Bootstrap Team. Bootstrap 5.3 Documentation[EB/OL]. https://getbootstrap.com, 2024.",
    "[8] Apache ECharts Team. ECharts 5.x Documentation[EB/OL]. https://echarts.apache.org, 2024.",
  ].forEach(r => content.push(p(r, { indent: false })));

  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("附录A 关键配置代码"));
  content.push(heading2("A.1 pom.xml 核心依赖"));
  content.push(codeBlock("<groupId>com.hospital</groupId>"));
  content.push(codeBlock("<artifactId>hospital-registration</artifactId>"));
  content.push(codeBlock("<!-- Shiro 1.13.0 + Spring Data JPA + Redis + Thymeleaf -->"));

  content.push(heading2("A.2 Shiro权限过滤链配置"));
  content.push(codeBlock("map.put(\"/user/toLogin\", \"anon\");"));
  content.push(codeBlock("map.put(\"/user/login\", \"anon\");"));
  content.push(codeBlock("map.put(\"/dept/list\", \"perms[dept:list]\");"));
  content.push(codeBlock("map.put(\"/doctor/list\", \"perms[doctor:list]\");"));
  content.push(codeBlock("map.put(\"/reg/list\", \"perms[reg:list]\");"));
  content.push(codeBlock("map.put(\"/reg/getDoctors/**\", \"perms[reg:toAdd]\");"));
  content.push(codeBlock("map.put(\"/**\", \"authc\");"));

  content.push(heading2("A.3 挂号创建核心代码"));
  content.push(codeBlock("public Register create(Register register) {"));
  content.push(codeBlock("  Doctor doctor = doctorRepo.findById(register.getDoctorId()).orElse(null);"));
  content.push(codeBlock("  if (doctor == null || doctor.getDeleted() == 1)"));
  content.push(codeBlock("    throw new RuntimeException(\"医生不存在或已停诊\");"));
  content.push(codeBlock("  long todayCount = registerRepo.countTodayByDoctor(docId, todayStart);"));
  content.push(codeBlock("  int seqNo = (int) todayCount + 1;"));
  content.push(codeBlock("  if (seqNo > doctor.getMaxPatients())"));
  content.push(codeBlock("    throw new RuntimeException(\"该医生今日号已满\");"));
  content.push(codeBlock("  register.setSequenceNo(seqNo);"));
  content.push(codeBlock("  register.setStatus(0);"));
  content.push(codeBlock("  return registerRepo.save(register);"));
  content.push(codeBlock("}"));

  return content;
}

// ========== Assemble ==========
async function main() {
  const doc = new Document({
    styles: {
      default: { document: { run: { font: "宋体", size: 24 } } },
      paragraphStyles: [
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { size: 32, bold: true, font: "黑体" },
          paragraph: { spacing: { before: 360, after: 240 }, outlineLevel: 0 } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { size: 28, bold: true, font: "黑体" },
          paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 } },
        { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { size: 24, bold: true, font: "黑体" },
          paragraph: { spacing: { before: 120, after: 80 }, outlineLevel: 2 } },
      ],
    },
    sections: [
      { properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1800, right: 1800 } } },
        children: createCoverPage() },
      { properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1800, right: 1800 } } },
        headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: "广州华商学院《软件框架技术应用》期末设计报告", font: "宋体", size: 18, color: "888888" })] })] }) },
        footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: "第 ", font: "宋体", size: 18 }), new TextRun({ children: [PageNumber.CURRENT], font: "宋体", size: 18 }), new TextRun({ text: " 页", font: "宋体", size: 18 })] })] }) },
        children: createContent() },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  const outPath = `${BASE}/医院门诊挂号管理系统-期末设计报告.docx`;
  fs.writeFileSync(outPath, buffer);
  console.log(`\n✅ Report generated: ${outPath}`);
  console.log(`Size: ${(buffer.length/1024).toFixed(1)} KB`);
}

main().catch(err => { console.error(err); process.exit(1); });
