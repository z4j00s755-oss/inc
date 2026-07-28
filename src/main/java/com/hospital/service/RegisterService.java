package com.hospital.service;

import com.hospital.pojo.Register;
import com.hospital.pojo.User;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface RegisterService {

    List<Register> getRegisterList();

    Register getRegisterByID(int id);

    /** 新建挂号（含排队序号计算、超限检查） */
    Register create(Register register);

    void update(Register register);

    /**
     * 状态流转（带权限校验）：
     * - 挂号员: status 0→3（取消）
     * - 医生:   status 0→1→2（待诊→就诊中→已完成），只能操作自己的患者
     * - 管理员: 全部状态可操作
     */
    void updateStatus(Integer id, Integer newStatus, User operator);

    /** 逻辑删除（仅管理员） */
    void delete(int id);

    long count();

    /** 今日挂号数 */
    long countToday();

    /** 各科室挂号量（ECharts 柱状图） */
    List<Map<String, Object>> countByDept();

    /** 挂号状态分布（ECharts 饼图） */
    List<Map<String, Object>> countByStatus();

    /** 近 7 天挂号趋势（ECharts 折线图） */
    List<Map<String, Object>> trendByDay(int days);
}
