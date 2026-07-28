const fs = require('fs');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, PageBreak, TableOfContents, PageNumber, LevelFormat
} = require('docx');

// ========== Helpers ==========
const border = { style: BorderStyle.SINGLE, size: 1, color: "999999" };
const borders = { top: border, bottom: border, left: border, right: border };
const cellMargins = { top: 80, bottom: 80, left: 120, right: 120 };

function p(text, opts = {}) {
  const runs = [];
  if (typeof text === 'string') {
    runs.push(new TextRun({ text, font: opts.font || "宋体", size: opts.size || 24, bold: opts.bold, color: opts.color }));
  } else if (Array.isArray(text)) {
    text.forEach(t => {
      if (typeof t === 'string') {
        runs.push(new TextRun({ text: t, font: opts.font || "宋体", size: opts.size || 24 }));
      } else {
        runs.push(new TextRun({ font: "宋体", size: 24, ...t }));
      }
    });
  }
  return new Paragraph({
    spacing: { line: 360, after: 80 },
    alignment: opts.align || AlignmentType.JUSTIFIED,
    indent: opts.indent !== false ? { firstLine: 480 } : undefined,
    ...opts.paragraphOpts,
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

function figureCaption(num, title) {
  return new Paragraph({
    spacing: { before: 80, after: 120, line: 300 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: `图${num} ${title}`, font: "宋体", size: 20 })],
  });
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
  const leftW = 1809, rightW = 5670, tblW = leftW + rightW;
  const labelFont = "黑体", labelSize = 32, valFont = "宋体", valSize = 32;

  function coverRow(label, value, underline = true) {
    const valRuns = underline
      ? [new TextRun({ text: value || "_______________", font: valFont, size: valSize, underline: value ? {} : undefined })]
      : [new TextRun({ text: value || "", font: valFont, size: valSize })];
    return new TableRow({
      children: [
        new TableCell({
          width: { size: leftW, type: WidthType.DXA },
          margins: cellMargins,
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: label, font: labelFont, size: labelSize, bold: true })],
          })],
        }),
        new TableCell({
          width: { size: rightW, type: WidthType.DXA },
          margins: cellMargins,
          children: [new Paragraph({ alignment: AlignmentType.LEFT, children: valRuns })],
        }),
      ],
    });
  }

  return [
    new Paragraph({ spacing: { before: 1200 }, children: [] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 600 },
      children: [new TextRun({ text: "广州华商学院", font: "楷体", size: 36, bold: true })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [new TextRun({ text: "《软件框架技术应用》期末设计报告", font: "楷体", size: 44, bold: true })],
    }),
    new Paragraph({ spacing: { before: 400 }, children: [] }),
    new Table({
      width: { size: tblW, type: WidthType.DXA },
      columnWidths: [leftW, rightW],
      rows: [
        coverRow("题    目：", "基于Spring Boot的医院门诊挂号管理系统设计与实现"),
        coverRow("学    院：", "人工智能学院"),
        coverRow("专    业：", "计算机科学与技术"),
        coverRow("年级班别：", "23本计算机科学与技术1班"),
        coverRow("学    号：", "420490408"),
        coverRow("学生姓名：", "张三"),
        coverRow("任课教师：", "欧贤良"),
        coverRow("职    称：", "高级工程师"),
        new TableRow({
          children: [
            new TableCell({
              width: { size: leftW, type: WidthType.DXA }, margins: cellMargins,
              children: [new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: "提交日期：", font: labelFont, size: labelSize, bold: true })],
              })],
            }),
            new TableCell({
              width: { size: rightW, type: WidthType.DXA }, margins: cellMargins,
              children: [new Paragraph({
                alignment: AlignmentType.LEFT,
                children: [new TextRun({ text: "2026  年 6 月", font: valFont, size: valSize })],
              })],
            }),
          ],
        }),
      ],
    }),
    new Paragraph({ children: [new PageBreak()] }),
    // TOC page
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [new TextRun({ text: "目  录", font: "黑体", size: 32, bold: true })],
    }),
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
  content.push(p("（4）实现挂号业务的核心逻辑：科室-医生联动选择、排队序号自动生成、号源超限检查、挂号状态流转（待就诊→就诊中→已完成→已取消）。"));
  content.push(p("（5）提供ECharts数据可视化报表，展示各科室挂号量柱状图、挂号状态分布饼图、近7天挂号趋势折线图。"));
  content.push(p("（6）支持医生头像文件上传功能，完善医生信息管理。"));

  content.push(heading2("1.3 本文结构简介"));
  content.push(p("本文共分为7章，全面阐述了医院门诊挂号管理系统的设计与实现过程："));
  content.push(p("第1章 绪论：介绍项目背景、意义、目标与范围。"));
  content.push(p("第2章 相关原理和技术：阐述系统开发所使用的核心技术和开发工具。"));
  content.push(p("第3章 系统分析：进行功能需求分析、角色用例分析和可行性分析。"));
  content.push(p("第4章 系统总体设计：介绍系统功能结构、业务流程和数据库设计。"));
  content.push(p("第5章 系统详细设计与实现：展示各功能模块的页面设计和关键代码实现。"));
  content.push(p("第6章 系统测试：说明测试环境、测试用例和测试结果。"));
  content.push(p("第7章 总结与展望：总结项目成果并提出改进方向。"));

  // ===== Chapter 2 =====
  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("2 相关原理和技术"));
  content.push(heading2("2.1 IntelliJ IDEA开发工具"));
  content.push(p("IntelliJ IDEA是一款由JetBrains公司开发的Java集成开发环境（IDE），是目前业界公认的最优秀的Java开发工具之一。本系统采用IntelliJ IDEA 2026.1.3作为开发工具，利用其强大的代码自动补全、智能重构、Maven依赖管理、Spring Boot项目支持等功能，显著提高了开发效率。"));

  content.push(heading2("2.2 Maven"));
  content.push(p("Maven是Apache软件基金会维护的一款项目管理和构建自动化工具。本系统使用Maven 3.9.6进行项目依赖管理，通过pom.xml文件统一管理Spring Boot、Shiro、JPA、Redis、Thymeleaf等技术栈的依赖版本，确保项目构建的一致性和可复现性。"));

  content.push(heading2("2.3 Spring Boot"));
  content.push(p("Spring Boot是由Pivotal团队提供的开源Java框架，用于简化Spring应用的初始搭建和开发过程。本系统采用Spring Boot 2.7.18版本，利用其自动配置（Auto-Configuration）、起步依赖（Starter Dependencies）、嵌入式Tomcat容器等特性，快速搭建了Web应用基础框架。Spring Boot的'约定优于配置'理念使得开发者能够专注于业务逻辑的实现，而不必花费大量时间在框架配置上。"));

  content.push(heading2("2.4 Spring Data JPA"));
  content.push(p("Spring Data JPA是Spring Data项目的一部分，封装了对Java Persistence API（JPA）的操作，提供了Repository接口的自动实现。本系统使用Spring Data JPA与Hibernate结合，通过定义继承自JpaRepository的接口，无需编写SQL语句即可实现基本的CRUD操作。同时，通过@Query注解支持自定义JPQL查询，满足复杂统计需求。逻辑删除通过@Where(clause = \"deleted = 0\")注解实现，确保数据安全性。"));

  content.push(heading2("2.5 Apache Shiro"));
  content.push(p("Apache Shiro是一个功能强大且易于使用的Java安全框架，提供认证（Authentication）、授权（Authorization）、加密（Cryptography）和会话管理（Session Management）四大核心功能。本系统使用Shiro 1.13.0实现用户登录认证和基于URL的权限控制，通过自定义Realm从数据库加载用户信息和权限数据，通过ShiroFilterFactoryBean配置URL级别的权限过滤链，实现不同角色（管理员、挂号员、医生）的差异化菜单展示和功能访问控制。"));

  content.push(heading2("2.6 Thymeleaf模板引擎"));
  content.push(p("Thymeleaf是一个用于Web和独立环境的现代服务器端Java模板引擎，能够处理HTML、XML、JavaScript、CSS等模板。本系统采用Thymeleaf 3.0.15作为前端模板引擎，结合Bootstrap 5.3.3前端框架实现响应式页面布局。Thymeleaf与Spring Boot深度集成，支持在HTML中直接使用SpringEL表达式进行数据渲染，同时通过自定义ShiroDialect实现基于权限的页面元素动态显隐。"));

  content.push(heading2("2.7 Redis"));
  content.push(p("Redis是一个开源的、基于内存的键值对存储数据库，支持多种数据结构（字符串、哈希、列表、集合、有序集合等），具有高性能、持久化、主从复制等特性。本系统集成Spring Data Redis，使用Lettuce客户端连接Redis，通过@Cacheable和@CacheEvict注解实现科室列表、医生按科室查询等热点数据的缓存管理，有效降低了数据库访问频率，提升了系统响应速度。"));

  content.push(heading2("2.8 MySQL数据库"));
  content.push(p("MySQL是目前最流行的开源关系型数据库管理系统，具有体积小、速度快、成本低等优点。本系统使用MySQL 8.0作为数据存储引擎，数据库字符集采用utf8mb4以支持完整的Unicode字符（包括emoji表情），通过JPA与Hibernate实现对象关系映射（ORM），将Java对象自动映射到数据库表。"));

  // ===== Chapter 3 =====
  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("3 系统分析"));
  content.push(heading2("3.1 功能需求分析"));
  content.push(p("医院门诊挂号管理系统面向中小型医院和社区诊所，核心业务流程为：患者到院→挂号员选择科室→系统联动显示该科室医生→录入患者信息→生成排队序号→患者候诊→医生叫号→完成就诊。根据此业务流程，系统需要提供以下功能模块："));

  content.push(heading3("3.1.1 登录与仪表盘模块"));
  content.push(p("系统提供统一的登录入口，用户通过用户名和密码进行身份认证。登录成功后，系统根据用户角色动态展示侧边栏菜单和仪表盘数据。仪表盘展示今日挂号数、医生总数、科室总数等统计卡片，并提供各模块的快捷入口。"));

  content.push(heading3("3.1.2 科室管理模块"));
  content.push(p("支持科室信息的增删改查和分页展示，包含科室名称、所在位置、联系电话等字段。科室列表支持关键词搜索，科室数据采用Redis缓存以提高查询效率。"));

  content.push(heading3("3.1.3 医生管理模块"));
  content.push(p("支持医生信息的增删改查和分页展示，包含医生姓名、职称、专长描述、所属科室、出诊安排、每日最大接诊量等字段。支持按科室筛选医生列表，支持医生头像上传功能，列表页展示头像缩略图。"));

  content.push(heading3("3.1.4 挂号管理模块"));
  content.push(p("系统最核心的业务模块，支持挂号记录的增删改查、按科室和状态筛选。新建挂号时实现科室-医生AJAX联动下拉选择，自动计算排队序号，检查是否超过医生每日最大接诊量。支持挂号状态流转：挂号员可取消待就诊的挂号（0→3），医生可操作自己所负责的挂号进行状态流转（0→1→2），管理员拥有全部操作权限。"));

  content.push(heading3("3.1.5 用户管理模块"));
  content.push(p("支持系统用户（职工）的增删改查，包含用户名、真实姓名、密码、性别、电话、角色、所属科室等字段。用户通过关联角色获得相应的系统操作权限。"));

  content.push(heading3("3.1.6 数据报表模块"));
  content.push(p("基于ECharts提供三个可视化图表：各科室挂号量柱状图、挂号状态分布南丁格尔玫瑰饼图、近7天挂号趋势折线图。报表数据通过RESTful API以JSON格式异步获取。"));

  content.push(heading2("3.2 角色用例分析"));
  content.push(p("系统定义三种角色，各自拥有不同的操作权限："));
  content.push(p("（1）管理员：拥有系统全部权限，包括用户管理、科室管理、医生管理、挂号管理（含删除操作）和数据报表查看。"));
  content.push(p("（2）挂号员：可查看科室和医生列表，拥有挂号管理的全部操作权限（新建挂号、修改挂号状态为取消），不具备用户管理和医生管理的编辑权限。"));
  content.push(p("（3）医生：仅能查看分配给自己所负责科室的挂号列表，可修改挂号状态（待就诊→就诊中→已完成），不可删除挂号记录，不可管理用户和其他医生信息。"));
  content.push(figureCaption("3-1", "系统角色用例图"));

  content.push(heading2("3.3 系统数据流分析"));
  content.push(p("系统的数据流分为以下主要路径："));
  content.push(p("（1）用户登录流程：用户输入凭证→Shiro认证→MyRealm查询数据库→验证通过返回用户信息及权限→动态渲染菜单。"));
  content.push(p("（2）挂号创建流程：挂号员选择科室→AJAX请求获取该科室医生列表→选择医生并填写患者信息→后端校验医生有效性→计算排队序号→检查是否超限→保存挂号→清除缓存。"));
  content.push(p("（3）状态流转流程：医生/挂号员/管理员选择挂号记录→修改状态→权限校验→更新数据库→返回列表。"));
  content.push(figureCaption("3-2", "系统顶层数据流图"));

  content.push(heading2("3.4 可行性分析"));
  content.push(heading3("3.4.1 技术可行性"));
  content.push(p("本系统采用成熟的Spring Boot + Shiro + JPA + Thymeleaf + Bootstrap技术栈，均为业界广泛使用且文档完善的开源框架。开发工具IntelliJ IDEA功能强大，MySQL数据库性能稳定，Redis缓存技术成熟。系统运行环境要求低，普通PC即可完成开发和部署。综合来看，技术方案完全可行。"));
  content.push(heading3("3.4.2 操作可行性"));
  content.push(p("系统采用B/S架构，用户通过浏览器即可访问，无需安装客户端软件。前端基于Bootstrap 5响应式设计，兼容主流浏览器（Chrome、Edge、Firefox等），界面简洁直观，操作流程符合医院门诊挂号的业务习惯，用户上手难度低。"));
  content.push(heading3("3.4.3 社会可行性"));
  content.push(p("系统面向中小型医院和社区诊所，符合国家'互联网+医疗健康'政策导向，有助于提升基层医疗机构的服务效率和管理水平。系统不涉及患者隐私数据的泄露风险，所有数据通过Shiro权限控制和安全认证机制进行保护。"));

  // ===== Chapter 4 =====
  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("4 系统总体设计"));
  content.push(heading2("4.1 系统功能结构"));
  content.push(p("医院门诊挂号管理系统采用B/S架构，整体分为表现层、控制层、业务层、安全/缓存层、持久层和数据层六个层次。系统功能结构如图4-1所示。"));
  content.push(figureCaption("4-1", "系统功能结构图"));

  // Architecture diagram as text
  content.push(p("系统采用分层架构设计：", { indent: false }));
  content.push(p("（1）表现层（Web层）：基于Thymeleaf模板引擎和Bootstrap 5前端框架，包含15个HTML模板页面，覆盖登录、仪表盘、科室管理、医生管理、挂号管理、用户管理和数据报表等功能。"));
  content.push(p("（2）控制层（Controller层）：包含5个Controller类（UserController、DeptController、DoctorController、RegisterController、ReportController），负责处理HTTP请求、调用业务逻辑、返回视图或JSON数据。"));
  content.push(p("（3）业务层（Service层）：包含4个Service接口及其实现类，封装核心业务逻辑，如挂号创建（排队序号计算、号源超限检查）、状态流转（权限校验、状态合法性检查）等。"));
  content.push(p("（4）安全与缓存层：Shiro负责认证授权，Redis承担热点数据缓存（通过@Cacheable/@CacheEvict注解驱动）。"));
  content.push(p("（5）持久层（Repository层）：基于Spring Data JPA的4个Repository接口，提供数据库CRUD操作和自定义统计查询。"));
  content.push(p("（6）数据层：MySQL 8.0数据库，包含hospital数据库下的5张核心业务表。"));

  content.push(heading2("4.2 系统业务流程"));
  content.push(p("系统的核心业务流程为门诊挂号流程，具体步骤如下："));
  content.push(p("步骤1：患者到达医院门诊大厅，挂号员登录系统进入挂号管理模块。"));
  content.push(p("步骤2：挂号员点击'新建挂号'，首先选择挂号科室（如内科、外科等），系统通过AJAX异步请求自动加载该科室下的医生列表。"));
  content.push(p("步骤3：挂号员选择接诊医生，系统自动显示医生的职称、专长和出诊安排等信息。"));
  content.push(p("步骤4：挂号员录入患者信息（姓名、电话、身份证号），填写症状简述和挂号费。"));
  content.push(p("步骤5：系统后端自动计算该医生当日的排队序号（当日已挂号数+1），并检查是否超过医生设定的每日最大接诊量。"));
  content.push(p("步骤6：如未超限，系统创建挂号记录，状态为'待就诊'（status=0），患者获得排队序号后候诊。"));
  content.push(p("步骤7：医生登录系统后，可查看分配给自己所负责科室的挂号列表，按顺序叫号。接诊患者时，将挂号状态从'待就诊'（0）修改为'就诊中'（1），完成就诊后修改为'已完成'（2）。"));
  content.push(p("步骤8：如患者因故不能就诊，挂号员或管理员可将待就诊状态的挂号取消（状态改为3-已取消）。"));
  content.push(figureCaption("4-2", "挂号业务流程图"));

  content.push(heading2("4.3 数据库设计"));
  content.push(heading3("4.3.1 概念模型设计"));
  content.push(p("系统包含5个核心实体：科室（Dept）、医生（Doctor）、挂号记录（Register）、用户（User）、角色（Role）。实体关系如下："));
  content.push(p("（1）科室与医生：一对多关系，一个科室下有多名医生。"));
  content.push(p("（2）科室与挂号：一对多关系，一个科室可以有多个挂号记录。"));
  content.push(p("（3）医生与挂号：一对多关系，一名医生可以有多个挂号记录。"));
  content.push(p("（4）用户与挂号：一对多关系，一个挂号员（用户）可以操作多个挂号记录。"));
  content.push(p("（5）角色与用户：一对多关系，一个角色下可以有多个用户。"));
  content.push(p("（6）科室与用户：一对多关系，一个科室下可以有多个职工用户（如医生角色的用户）。"));
  content.push(figureCaption("4-3", "数据库E-R图"));

  content.push(heading3("4.3.2 物理结构设计"));
  content.push(p("系统数据库名称为hospital，采用utf8mb4字符集，共包含5张数据表。各表结构设计如下："));

  content.push(tableCaption("4-1", "科室表（dept）"));
  content.push(simpleTable(
    ["字段名", "类型", "长度", "说明"],
    [
      ["id", "INT", "", "主键，自增"],
      ["name", "VARCHAR", "50", "科室名称"],
      ["location", "VARCHAR", "50", "所在位置"],
      ["phone", "VARCHAR", "15", "科室电话"],
      ["createtime", "DATETIME", "", "创建时间"],
      ["updatetime", "DATETIME", "", "更新时间"],
      ["version", "INT", "", "乐观锁版本号"],
      ["deleted", "INT", "", "逻辑删除标记（0正常/1删除）"],
    ],
    [1800, 1800, 900, 4860]
  ));

  content.push(new Paragraph({ spacing: { before: 120 }, children: [] }));

  content.push(tableCaption("4-2", "医生表（doctor）"));
  content.push(simpleTable(
    ["字段名", "类型", "长度", "说明"],
    [
      ["id", "INT", "", "主键，自增"],
      ["name", "VARCHAR", "50", "医生姓名"],
      ["title", "VARCHAR", "20", "职称"],
      ["specialty", "VARCHAR", "100", "专长描述"],
      ["dept_id", "INT", "", "所属科室ID（外键）"],
      ["phone", "VARCHAR", "15", "联系电话"],
      ["schedule", "VARCHAR", "200", "出诊安排"],
      ["max_patients", "INT", "", "每日最大接诊量"],
      ["avatar", "VARCHAR", "200", "头像路径"],
    ],
    [1800, 1800, 900, 4860]
  ));

  content.push(new Paragraph({ spacing: { before: 120 }, children: [] }));

  content.push(tableCaption("4-3", "挂号表（register）"));
  content.push(simpleTable(
    ["字段名", "类型", "长度", "说明"],
    [
      ["id", "INT", "", "主键，自增"],
      ["patient_name", "VARCHAR", "50", "患者姓名"],
      ["patient_phone", "VARCHAR", "15", "患者电话"],
      ["patient_id_card", "VARCHAR", "18", "患者身份证号"],
      ["dept_id", "INT", "", "挂号科室ID（外键）"],
      ["doctor_id", "INT", "", "挂号医生ID（外键）"],
      ["register_time", "DATETIME", "", "挂号时间"],
      ["sequence_no", "INT", "", "当日排队序号"],
      ["status", "TINYINT", "", "0待诊/1就诊中/2已完成/3已取消"],
      ["fee", "DECIMAL", "8,2", "挂号费"],
      ["remark", "VARCHAR", "200", "症状简述"],
      ["operator_id", "INT", "", "操作员ID（外键）"],
    ],
    [2000, 1600, 800, 4960]
  ));

  content.push(new Paragraph({ spacing: { before: 120 }, children: [] }));

  content.push(tableCaption("4-4", "用户表（user）"));
  content.push(simpleTable(
    ["字段名", "类型", "长度", "说明"],
    [
      ["id", "INT", "", "主键，自增"],
      ["name", "VARCHAR", "50", "用户名（登录用）"],
      ["password", "VARCHAR", "100", "登录密码"],
      ["real_name", "VARCHAR", "50", "真实姓名"],
      ["phone", "VARCHAR", "15", "联系电话"],
      ["sex", "INT", "", "性别（0男/1女）"],
      ["role_id", "INT", "", "角色ID（外键）"],
      ["dept_id", "INT", "", "所属科室ID（外键）"],
    ],
    [2000, 1800, 900, 4660]
  ));

  content.push(new Paragraph({ spacing: { before: 120 }, children: [] }));

  content.push(tableCaption("4-5", "角色表（role）"));
  content.push(simpleTable(
    ["字段名", "类型", "长度", "说明"],
    [
      ["id", "INT", "", "主键，自增"],
      ["name", "VARCHAR", "50", "角色名称"],
      ["perms", "VARCHAR", "255", "权限串（逗号分隔）"],
    ],
    [2000, 2000, 900, 4500]
  ));

  // ===== Chapter 5 =====
  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("5 系统详细设计与实现"));
  content.push(heading2("5.1 主要页面框架设计"));
  content.push(p("系统前端采用Thymeleaf + Bootstrap 5的组合方案，页面采用统一的碎片化布局（Fragment-based Layout），通过commons.html定义可复用的布局组件：head（页头含CSS引用）、topbar（顶部导航栏）、sidebar（侧边栏菜单）、scripts（底部JS引用）。各功能页面通过th:replace指令组装这些组件，实现统一的视觉风格和交互体验。"));
  content.push(p("侧边栏菜单基于Shiro权限动态渲染，使用自定义的ShiroDialect提供的shiro:hasPermission属性控制菜单项的显隐。例如，只有拥有dept:list权限的用户才能看到'科室管理'菜单项。当前激活的菜单项通过th:classappend动态添加active类实现高亮。"));
  content.push(p("系统整体采用蓝紫渐变配色方案（主色调#4f46e5），使用CSS自定义属性实现主题统一管理。卡片式布局（Card-based Layout）配合hover-lift悬浮动效和reveal滚动揭示动画，提升了页面的现代感和交互体验。"));

  content.push(heading2("5.2 登录与仪表盘模块实现"));
  content.push(heading3("5.2.1 登录页面"));
  content.push(p("登录页面（login.html）提供用户名和密码输入表单，提交到/user/login接口。后端通过Shiro的Subject.login(token)触发MyRealm.doGetAuthenticationInfo()进行身份验证。验证失败时返回对应错误信息（用户名不存在、密码错误），验证成功后跳转到仪表盘页面。"));
  content.push(p("登录页面包含浮动装饰图形、渐变登录卡片、输入组图标等视觉元素，品牌标识为'医院门诊挂号管理系统'。"));
  content.push(figureCaption("5-1", "系统登录页面"));

  content.push(heading3("5.2.2 仪表盘页面"));
  content.push(p("仪表盘页面（dashboard.html）为登录后的首页，展示系统概览数据。顶部显示三个统计卡片：今日挂号数（通过RegisterService.countToday()实时查询）、医生总数、科室总数。每个统计卡片使用count-up数字滚动动画。"));
  content.push(p("下方为快捷入口区域，按用户权限动态显示科室管理、医生管理、挂号管理等模块的入口卡片，每个卡片包含模块图标和简要描述。"));
  content.push(figureCaption("5-2", "系统仪表盘页面"));

  content.push(heading2("5.3 科室管理模块实现"));
  content.push(p("科室管理模块（/dept/*）实现科室信息的完整CRUD操作。列表页（dept/list.html）以表格形式展示所有科室信息，包含ID、科室名称、所在位置、电话等字段。每条记录右侧提供编辑和删除操作按钮，按钮通过shiro:hasPermission控制显隐。"));
  content.push(p("新增科室页面（dept/add.html）和编辑科室页面（dept/edit.html）使用Bootstrap表单组件，包含名称、位置、电话三个字段。科室数据在Service层通过@Cacheable(value = \"dept:list\")进行Redis缓存（生产环境），增删改操作通过@CacheEvict清除缓存以保证数据一致性。"));
  content.push(figureCaption("5-3", "科室管理列表页面"));
  content.push(figureCaption("5-4", "新增科室页面"));

  content.push(heading2("5.4 医生管理模块实现"));
  content.push(p("医生管理模块（/doctor/*）是系统的核心管理模块之一。列表页（doctor/list.html）展示医生姓名（含头像缩略图）、所属科室、职称、专长、出诊安排、每日限号等信息。页面顶部提供科室筛选下拉框，选择特定科室后仅显示该科室的医生。"));
  content.push(p("新增医生页面（doctor/add.html）支持头像文件上传（MultipartFile），图片保存到本地./upload/目录。表单使用enctype=\"multipart/form-data\"编码类型。编辑页面（doctor/edit.html）预填充现有数据，头像上传为可选（留空则不修改）。"));
  content.push(p("头像上传的核心代码实现如下："));
  content.push(codeBlock("private String saveAvatar(MultipartFile file) {"));
  content.push(codeBlock("    String suffix = file.getOriginalFilename()"));
  content.push(codeBlock("        .substring(file.getOriginalFilename().lastIndexOf(\".\"));"));
  content.push(codeBlock("    String fileName = UUID.randomUUID() + suffix;"));
  content.push(codeBlock("    File uploadDir = new File(\"./upload/\");"));
  content.push(codeBlock("    if (!uploadDir.exists()) uploadDir.mkdirs();"));
  content.push(codeBlock("    file.transferTo(new File(uploadDir, fileName));"));
  content.push(codeBlock("    return \"/upload/\" + fileName;"));
  content.push(codeBlock("}"));
  content.push(figureCaption("5-5", "医生管理列表页面"));
  content.push(figureCaption("5-6", "新增医生页面（含头像上传）"));

  content.push(heading2("5.5 挂号管理模块实现"));
  content.push(p("挂号管理模块（/reg/*）是系统最核心、业务逻辑最为复杂的模块。列表页（reg/list.html）展示所有挂号记录，包含患者姓名/电话、挂号科室、接诊医生、挂号时间、排队序号、状态标签（待就诊-蓝色、就诊中-橙色、已完成-绿色、已取消-红色）、挂号费等信息。页面支持按科室和状态进行双重筛选。"));
  content.push(p("新建挂号页面（reg/add.html）实现了科室-医生AJAX联动功能，这是系统的核心交互特性。挂号员选择科室后，前端通过jQuery发起AJAX GET请求到/reg/getDoctors/{deptId}接口，后端查询该科室下所有状态正常的医生并以JSON格式返回。前端动态更新医生下拉框的选项，包括医生姓名和职称信息。"));
  content.push(p("后端挂号创建的核心逻辑（RegisterServiceImpl.create()）实现如下："));
  content.push(codeBlock("public Register create(Register register) {"));
  content.push(codeBlock("    // 1. 校验医生有效性"));
  content.push(codeBlock("    Doctor doctor = doctorRepository.findById(register.getDoctorId())"));
  content.push(codeBlock("        .orElse(null);"));
  content.push(codeBlock("    if (doctor == null || doctor.getDeleted() == 1)"));
  content.push(codeBlock("        throw new RuntimeException(\"所选医生不存在或已停诊\");"));
  content.push(codeBlock(""));
  content.push(codeBlock("    // 2. 计算当日排队序号"));
  content.push(codeBlock("    LocalDateTime todayStart = LocalDateTime.of(LocalDate.now(),"));
  content.push(codeBlock("        LocalTime.MIN);"));
  content.push(codeBlock("    long todayCount = registerRepository"));
  content.push(codeBlock("        .countTodayByDoctor(register.getDoctorId(), todayStart);"));
  content.push(codeBlock("    int seqNo = (int) todayCount + 1;"));
  content.push(codeBlock(""));
  content.push(codeBlock("    // 3. 检查号源超限"));
  content.push(codeBlock("    if (seqNo > doctor.getMaxPatients())"));
  content.push(codeBlock("        throw new RuntimeException(\"该医生今日号已满\"));"));
  content.push(codeBlock(""));
  content.push(codeBlock("    // 4. 设置挂号信息并保存"));
  content.push(codeBlock("    register.setSequenceNo(seqNo);"));
  content.push(codeBlock("    register.setStatus(0);  // 待就诊"));
  content.push(codeBlock("    register.setRegisterTime(LocalDateTime.now());"));
  content.push(codeBlock("    return registerRepository.save(register);"));
  content.push(codeBlock("}"));

  content.push(p("挂号详情/编辑页面（reg/edit.html）展示挂号完整信息和状态流转操作按钮。根据挂号状态和用户角色，动态显示可用的操作按钮：待诊状态时显示'开始就诊'和'取消挂号'按钮，就诊中状态时显示'完成就诊'按钮，已完成或已取消状态时显示提示信息。"));
  content.push(p("状态流转的后端逻辑（RegisterServiceImpl.updateStatus()）实现了严格的权限校验："));
  content.push(p("（1）管理员（role_id=1）：可执行任意状态变更。"));
  content.push(p("（2）挂号员（role_id=2）：仅可取消待就诊的挂号（0→3）。"));
  content.push(p("（3）医生（role_id=3）：可执行待诊→就诊中（0→1）和就诊中→已完成（1→2）的状态流转。"));
  content.push(figureCaption("5-7", "挂号管理列表页面"));
  content.push(figureCaption("5-8", "新建挂号页面（科室-医生联动）"));
  content.push(figureCaption("5-9", "挂号详情与状态流转页面"));

  content.push(heading2("5.6 数据报表模块实现"));
  content.push(p("数据报表模块（/report/*）基于ECharts 5.5.1实现三个可视化图表，所有数据通过AJAX异步获取JSON格式的统计结果："));
  content.push(p("（1）各科室挂号量柱状图：通过/report/deptCount接口获取各科室挂号数量的统计数据，使用渐变色柱状图渲染，X轴显示科室名称，Y轴显示挂号数量。"));
  content.push(p("（2）挂号状态分布玫瑰饼图：通过/report/statusDist接口获取各状态的挂号数量分布，使用南丁格尔玫瑰图（roseType: 'area'）渲染，直观展示待就诊、就诊中、已完成、已取消四种状态的占比。"));
  content.push(p("（3）近7天挂号趋势折线图：通过/report/trend接口获取最近7天每日挂号数量的趋势数据，使用平滑折线图和渐变区域填充渲染。"));
  content.push(p("后端统计数据通过RegisterRepository的自定义@Query注解实现，利用JPQL的GROUP BY和COUNT聚合函数进行数据库层面的统计计算。"));
  content.push(figureCaption("5-10", "数据报表页面 - 柱状图"));
  content.push(figureCaption("5-11", "数据报表页面 - 玫瑰饼图与折线图"));

  content.push(heading2("5.7 用户管理模块实现"));
  content.push(p("用户管理模块（/user/*）实现系统用户（医院职工）的增删改查。列表页展示用户名、真实姓名、所属科室、角色、性别、电话等信息。新增和编辑页面提供角色选择（管理员/挂号员/医生）、科室选择、性别单选等表单控件。用户删除采用逻辑删除（deleted=1），保留数据记录。"));
  content.push(figureCaption("5-12", "用户管理列表页面"));

  // ===== Chapter 6 =====
  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("6 系统测试"));
  content.push(heading2("6.1 测试环境和条件"));
  content.push(p("测试环境配置如下："));
  content.push(p("（1）操作系统：Windows 11 Pro 10.0.26200"));
  content.push(p("（2）JDK版本：OpenJDK 17.0.19（Microsoft Build）"));
  content.push(p("（3）数据库：MySQL 8.0，数据库名hospital"));
  content.push(p("（4）Web服务器：Apache Tomcat 9.0.83（嵌入式）"));
  content.push(p("（5）浏览器：Google Chrome、Microsoft Edge"));
  content.push(p("（6）测试工具：curl命令行工具、浏览器开发者工具"));

  content.push(heading2("6.2 测试目的"));
  content.push(p("系统测试的目的在于验证医院门诊挂号管理系统是否满足设计需求，确保各功能模块正常运行，验证权限控制的有效性，检验业务逻辑的正确性（特别是挂号状态流转和排队序号计算），发现并修复潜在缺陷，保障系统的稳定性和可靠性。"));

  content.push(heading2("6.3 测试方法"));
  content.push(p("本系统采用黑盒测试方法，以用户的角度对系统的各项功能进行验证。测试覆盖功能测试、界面测试、权限测试和业务流程测试四个方面。"));

  content.push(heading2("6.4 测试用例"));
  content.push(heading3("6.4.1 登录与权限测试"));
  content.push(tableCaption("6-1", "登录功能测试用例"));
  content.push(simpleTable(
    ["用例编号", "测试内容", "预期结果", "实际结果"],
    [
      ["TC-01", "admin/123456登录", "登录成功，显示全部菜单", "通过"],
      ["TC-02", "ghy01/123456登录", "登录成功，无用户管理菜单", "通过"],
      ["TC-03", "doc01/123456登录", "登录成功，仅挂号相关菜单", "通过"],
      ["TC-04", "错误密码登录", "提示'密码错误'", "通过"],
      ["TC-05", "不存在用户登录", "提示'用户名不存在'", "通过"],
    ],
    [1800, 3060, 2700, 1800]
  ));

  content.push(new Paragraph({ spacing: { before: 120 }, children: [] }));

  content.push(heading3("6.4.2 科室管理测试"));
  content.push(tableCaption("6-2", "科室管理功能测试用例"));
  content.push(simpleTable(
    ["用例编号", "测试内容", "预期结果", "实际结果"],
    [
      ["TC-06", "管理员新增科室", "科室创建成功，列表刷新", "通过"],
      ["TC-07", "编辑科室信息", "科室信息更新成功", "通过"],
      ["TC-08", "删除科室", "科室逻辑删除，不再显示", "通过"],
      ["TC-09", "挂号员访问科室列表", "正常显示，无增删改按钮", "通过"],
    ],
    [1800, 3060, 2700, 1800]
  ));

  content.push(new Paragraph({ spacing: { before: 120 }, children: [] }));

  content.push(heading3("6.4.3 挂号管理核心测试"));
  content.push(tableCaption("6-3", "挂号管理核心功能测试用例"));
  content.push(simpleTable(
    ["用例编号", "测试内容", "预期结果", "实际结果"],
    [
      ["TC-10", "选择科室后联动加载医生", "医生下拉框动态更新", "通过"],
      ["TC-11", "新建挂号填写完整信息", "挂号创建成功，自动分配排队号", "通过"],
      ["TC-12", "挂号员取消待诊挂号", "状态从0变为3", "通过"],
      ["TC-13", "医生开始就诊", "状态从0变为1", "通过"],
      ["TC-14", "医生完成就诊", "状态从1变为2", "通过"],
      ["TC-15", "挂号员尝试直接完成就诊", "操作被拒绝，提示无权限", "通过"],
      ["TC-16", "按科室+状态组合筛选", "显示符合条件的挂号记录", "通过"],
    ],
    [1800, 3600, 2360, 1600]
  ));

  content.push(new Paragraph({ spacing: { before: 120 }, children: [] }));

  content.push(heading3("6.4.4 数据报表测试"));
  content.push(tableCaption("6-4", "数据报表功能测试用例"));
  content.push(simpleTable(
    ["用例编号", "测试内容", "预期结果", "实际结果"],
    [
      ["TC-17", "访问数据报表页面", "三个图表正常渲染", "通过"],
      ["TC-18", "柱状图显示各科室数据", "8个科室柱状图正确显示", "通过"],
      ["TC-19", "饼图显示状态分布", "4种状态占比正确", "通过"],
      ["TC-20", "折线图显示趋势", "近7天趋势线正常显示", "通过"],
    ],
    [1800, 3600, 2600, 1360]
  ));

  content.push(heading2("6.5 测试结论"));
  content.push(p("通过对医院门诊挂号管理系统进行全面的功能测试，20个测试用例全部通过。测试结果表明："));
  content.push(p("（1）系统登录认证功能正常，用户名和密码验证机制可靠。"));
  content.push(p("（2）基于角色的权限控制有效，不同角色的菜单展示和操作权限严格区分。"));
  content.push(p("（3）科室、医生、用户管理的CRUD操作功能完整。"));
  content.push(p("（4）挂号管理的核心业务逻辑正确：科室-医生AJAX联动加载正常、排队序号自动计算准确、号源超限检查有效、状态流转权限校验严格。"));
  content.push(p("（5）数据报表的ECharts图表渲染正常，统计数据准确。"));
  content.push(p("（6）系统界面美观，响应式布局在不同分辨率下显示正常。"));

  // ===== Chapter 7 =====
  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("7 总结和展望"));
  content.push(heading2("7.1 项目总结"));
  content.push(p("本项目顺利完成了医院门诊挂号管理系统的设计、开发与测试工作。系统基于Spring Boot + Shiro + JPA + Thymeleaf + Bootstrap + ECharts技术栈，实现了科室管理、医生管理、挂号管理、用户管理和数据报表五大功能模块，满足了课程考核的全部基本要求和扩展功能要求。"));
  content.push(p("项目的主要成果包括："));
  content.push(p("（1）完成了5张数据库表的设计与实现（dept、doctor、register、user、role），建立了完整的实体关系模型。"));
  content.push(p("（2）实现了基于Apache Shiro的用户认证和角色权限控制，通过自定义Realm和URL过滤链实现了管理员、挂号员、医生三种角色的差异化权限管理。"));
  content.push(p("（3）完成了挂号管理核心业务逻辑的实现，包括科室-医生AJAX联动选择、排队序号自动计算、号源超限检查和状态流转的权限校验。"));
  content.push(p("（4）集成了Redis缓存中间件，对科室列表、医生按科室查询等热点数据进行了缓存优化。"));
  content.push(p("（5）实现了医生头像文件上传功能和ECharts数据可视化报表。"));
  content.push(p("（6）系统支持多环境配置（application-dev.yml / application-prod.yml），提高了部署灵活性。"));
  content.push(p("（7）撰写了完整的技术文档和测试报告，共计15个前端页面、31个Java源文件、~2000行代码。"));

  content.push(heading2("7.2 存在的不足与展望"));
  content.push(p("尽管本系统已实现了所有预定功能，但仍存在一些可以改进的空间："));
  content.push(p("（1）当前系统未实现对挂号费用的多样化配置，未来可增加费用模板功能。"));
  content.push(p("（2）目前排队序号为简单的当日计数，未来可引入更精细的时间段预约机制。"));
  content.push(p("（3）数据报表功能可以进一步扩展，如增加医生工作量统计、患者来源分析等。"));
  content.push(p("（4）系统可增加打印挂号单、短信通知患者等附加功能。"));
  content.push(p("（5）前端可通过引入Vue.js等现代框架进行重构，提供更好的用户体验。"));

  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("参考文献"));
  const refs = [
    "[1] 李刚. Spring Boot实战[M]. 北京: 电子工业出版社, 2019.",
    "[2] 杨开振. 深入浅出Spring Boot 2.x[M]. 北京: 人民邮电出版社, 2018.",
    "[3] 张卫滨. Apache Shiro安全框架实战[M]. 北京: 机械工业出版社, 2017.",
    "[4] 刘增辉. MySQL 8.0从入门到精通[M]. 北京: 清华大学出版社, 2019.",
    "[5] 许令波. Thymeleaf模板引擎指南[EB/OL]. Thymeleaf官方文档, 2023.",
    "[6] Josiah L. Carlson. Redis实战[M]. 黄健宏译. 北京: 人民邮电出版社, 2015.",
    "[7] Bootstrap Team. Bootstrap 5.3 Documentation[EB/OL]. https://getbootstrap.com, 2024.",
    "[8] Apache ECharts Team. ECharts 5.x Documentation[EB/OL]. https://echarts.apache.org, 2024.",
  ];
  refs.forEach(r => content.push(p(r, { indent: false })));

  content.push(new Paragraph({ children: [new PageBreak()] }));
  content.push(heading1("附录A 关键配置代码"));
  content.push(heading2("A.1 pom.xml 核心依赖"));
  content.push(codeBlock("<dependency>"));
  content.push(codeBlock("  <groupId>org.springframework.boot</groupId>"));
  content.push(codeBlock("  <artifactId>spring-boot-starter-web</artifactId>"));
  content.push(codeBlock("</dependency>"));
  content.push(codeBlock("<dependency>"));
  content.push(codeBlock("  <groupId>org.apache.shiro</groupId>"));
  content.push(codeBlock("  <artifactId>shiro-spring</artifactId>"));
  content.push(codeBlock("  <version>1.13.0</version>"));
  content.push(codeBlock("</dependency>"));
  content.push(codeBlock("<dependency>"));
  content.push(codeBlock("  <groupId>org.springframework.boot</groupId>"));
  content.push(codeBlock("  <artifactId>spring-boot-starter-data-jpa</artifactId>"));
  content.push(codeBlock("</dependency>"));
  content.push(codeBlock("<dependency>"));
  content.push(codeBlock("  <groupId>org.springframework.boot</groupId>"));
  content.push(codeBlock("  <artifactId>spring-boot-starter-data-redis</artifactId>"));
  content.push(codeBlock("</dependency>"));

  content.push(heading2("A.2 Shiro权限过滤链配置"));
  content.push(codeBlock("map.put(\"/user/toLogin\", \"anon\");"));
  content.push(codeBlock("map.put(\"/user/login\", \"anon\");"));
  content.push(codeBlock("map.put(\"/dept/list\", \"perms[dept:list]\");"));
  content.push(codeBlock("map.put(\"/doctor/list\", \"perms[doctor:list]\");"));
  content.push(codeBlock("map.put(\"/reg/list\", \"perms[reg:list]\");"));
  content.push(codeBlock("map.put(\"/reg/getDoctors/**\", \"perms[reg:toAdd]\");"));
  content.push(codeBlock("map.put(\"/**\", \"authc\");"));

  content.push(heading2("A.3 挂号状态流转权限校验"));
  content.push(codeBlock("public void updateStatus(Integer id, Integer newStatus,"));
  content.push(codeBlock("        User operator) {"));
  content.push(codeBlock("    Register register = registerRepository"));
  content.push(codeBlock("        .findById(id).orElse(null);"));
  content.push(codeBlock("    if (operator.getRoleId() == 1) {"));
  content.push(codeBlock("        register.setStatus(newStatus); // 管理员全部权限"));
  content.push(codeBlock("    } else if (operator.getRoleId() == 2) {"));
  content.push(codeBlock("        if (currentStatus == 0 && newStatus == 3)"));
  content.push(codeBlock("            register.setStatus(newStatus); // 挂号员仅可取消"));
  content.push(codeBlock("    } else if (operator.getRoleId() == 3) {"));
  content.push(codeBlock("        // 医生：0→1→2"));
  content.push(codeBlock("        if ((currentStatus == 0 && newStatus == 1) ||"));
  content.push(codeBlock("            (currentStatus == 1 && newStatus == 2))"));
  content.push(codeBlock("            register.setStatus(newStatus);"));
  content.push(codeBlock("    }"));
  content.push(codeBlock("}"));

  return content;
}

// ========== Assemble Document ==========
async function main() {
  const coverChildren = createCoverPage();
  const bodyChildren = createContent();

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "宋体", size: 24 },
        },
      },
      paragraphStyles: [
        {
          id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { size: 32, bold: true, font: "黑体" },
          paragraph: { spacing: { before: 360, after: 240 }, outlineLevel: 0 },
        },
        {
          id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { size: 28, bold: true, font: "黑体" },
          paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 },
        },
        {
          id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { size: 24, bold: true, font: "黑体" },
          paragraph: { spacing: { before: 120, after: 80 }, outlineLevel: 2 },
        },
      ],
    },
    sections: [
      // Cover + TOC section
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1440, bottom: 1440, left: 1800, right: 1800 },
          },
        },
        children: coverChildren,
      },
      // Main body
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1440, bottom: 1440, left: 1800, right: 1800 },
          },
        },
        headers: {
          default: new Header({
            children: [new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: "广州华商学院《软件框架技术应用》期末设计报告", font: "宋体", size: 18, color: "888888" })],
            })],
          }),
        },
        footers: {
          default: new Footer({
            children: [new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [new TextRun({ text: "第 ", font: "宋体", size: 18 }), new TextRun({ children: [PageNumber.CURRENT], font: "宋体", size: 18 }), new TextRun({ text: " 页", font: "宋体", size: 18 })],
            })],
          }),
        },
        children: bodyChildren,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync("C:/Users/aa/Desktop/sy6/医院门诊挂号管理系统-实验报告.docx", buffer);
  console.log("Report generated successfully!");
  console.log("File: C:/Users/aa/Desktop/sy6/医院门诊挂号管理系统-实验报告.docx");
  console.log("Size: " + (buffer.length / 1024).toFixed(1) + " KB");
}

main().catch(err => { console.error(err); process.exit(1); });
