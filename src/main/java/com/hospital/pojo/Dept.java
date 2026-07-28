package com.hospital.pojo;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.Where;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;
import java.time.LocalDateTime;

/**
 * 科室实体 —— 对应 dept 表.
 */
@Entity
@Table(name = "dept")
@Where(clause = "deleted = 0")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Dept {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    /** 科室名称 */
    @Column(name = "name")
    private String name;

    /** 所在位置 */
    @Column(name = "location")
    private String location;

    /** 科室电话 */
    @Column(name = "phone")
    private String phone;

    @Column(name = "createtime")
    private LocalDateTime createtime;

    @Column(name = "updatetime")
    private LocalDateTime updatetime;

    @Column(name = "version")
    private Integer version;

    /** 逻辑删除标记（0:正常 1:已删除）—— 通过 @Where 自动过滤 */
    @Column(name = "deleted")
    private Integer deleted;
}
