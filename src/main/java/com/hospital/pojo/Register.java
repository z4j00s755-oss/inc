package com.hospital.pojo;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Where;
import org.springframework.format.annotation.DateTimeFormat;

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
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 挂号实体 —— 对应 register 表.
 * <p>状态流转: 0待就诊 → 1就诊中 → 2已完成; 任意状态可 → 3已取消.</p>
 */
@Entity
@Table(name = "register")
@Where(clause = "deleted = 0")
@Getter
@Setter
@NoArgsConstructor
public class Register {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    /** 患者姓名 */
    @Column(name = "patient_name")
    private String patientName;

    /** 患者电话 */
    @Column(name = "patient_phone")
    private String patientPhone;

    /** 患者身份证号 */
    @Column(name = "patient_id_card")
    private String patientIdCard;

    /** 挂号科室 id */
    @Column(name = "dept_id")
    private Integer deptId;

    /** 挂号医生 id */
    @Column(name = "doctor_id")
    private Integer doctorId;

    /** 挂号时间 */
    @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    @Column(name = "register_time")
    private LocalDateTime registerTime;

    /** 当日排队序号 */
    @Column(name = "sequence_no")
    private Integer sequenceNo;

    /**
     * 挂号状态: 0待就诊  1就诊中  2已完成  3已取消
     */
    @Column(name = "status")
    private Integer status;

    /** 挂号费 */
    @Column(name = "fee")
    private BigDecimal fee;

    /** 症状简述 */
    @Column(name = "remark")
    private String remark;

    /** 操作员 id（挂号员） */
    @Column(name = "operator_id")
    private Integer operatorId;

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

    /** 关联医生对象（只读） */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "doctor_id", insertable = false, updatable = false)
    private Doctor doctor;

    /** 关联操作员对象（只读） */
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "operator_id", insertable = false, updatable = false)
    private User operator;

    /** 状态中文（仅前端展示，非持久化） */
    @Transient
    public String getStatusText() {
        if (status == null) return "";
        switch (status) {
            case 0: return "待就诊";
            case 1: return "就诊中";
            case 2: return "已完成";
            case 3: return "已取消";
            default: return "未知";
        }
    }
}
