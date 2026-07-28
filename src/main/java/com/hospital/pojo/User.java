package com.hospital.pojo;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Where;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.FetchType;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;
import javax.persistence.Transient;
import java.time.LocalDateTime;

/**
 * 用户实体（职工登录）—— 对应 user 表, 同时作为 Shiro 认证主体(Principal).
 */
@Entity
@Table(name = "user")
@Where(clause = "deleted = 0")
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    /** 用户名（登录用） */
    @Column(name = "name")
    private String name;

    /** 密码 */
    @Column(name = "password")
    private String password;

    /** 真实姓名 */
    @Column(name = "real_name")
    private String realName;

    /** 电话 */
    @Column(name = "phone")
    private String phone;

    /** 性别: 0 男  1 女 */
    @Column(name = "sex")
    private Integer sex;

    /** 角色 id（关联 role.id） */
    @Column(name = "role_id")
    private Integer roleId;

    /** 所属科室 id（关联 dept.id） */
    @Column(name = "dept_id")
    private Integer deptId;

    @Column(name = "createtime")
    private LocalDateTime createtime;

    @Column(name = "updatetime")
    private LocalDateTime updatetime;

    @Column(name = "version")
    private Integer version;

    @Column(name = "deleted")
    private Integer deleted;

    /** 关联角色对象（只读） */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "role_id", insertable = false, updatable = false)
    private Role role;

    /** 关联科室对象（只读） */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "dept_id", insertable = false, updatable = false)
    private Dept dept;

    /** 性别中文（仅前端展示，非持久化） */
    @Transient
    public String getSexText() {
        if (sex == null) return "";
        return sex == 0 ? "男" : "女";
    }
}
