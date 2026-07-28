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
import java.time.LocalDateTime;

/**
 * 医生实体 —— 对应 doctor 表.
 */
@Entity
@Table(name = "doctor")
@Where(clause = "deleted = 0")
@Getter
@Setter
@NoArgsConstructor
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    /** 医生姓名 */
    @Column(name = "name")
    private String name;

    /** 职称（主任医师 / 副主任医师 / 主治医师 等） */
    @Column(name = "title")
    private String title;

    /** 专长描述 */
    @Column(name = "specialty")
    private String specialty;

    /** 所属科室 id */
    @Column(name = "dept_id")
    private Integer deptId;

    /** 联系电话 */
    @Column(name = "phone")
    private String phone;

    /** 出诊安排 */
    @Column(name = "schedule")
    private String schedule;

    /** 每日最大接诊量 */
    @Column(name = "max_patients")
    private Integer maxPatients;

    /** 头像路径 */
    @Column(name = "avatar")
    private String avatar;

    @Column(name = "createtime")
    private LocalDateTime createtime;

    @Column(name = "updatetime")
    private LocalDateTime updatetime;

    @Column(name = "version")
    private Integer version;

    @Column(name = "deleted")
    private Integer deleted;

    /** 关联科室对象（只读） */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "dept_id", insertable = false, updatable = false)
    private Dept dept;
}
