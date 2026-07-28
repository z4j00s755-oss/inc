package com.hospital.repository;

import com.hospital.pojo.Register;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface RegisterRepository extends JpaRepository<Register, Integer> {

    /** 按医生 id 查询挂号列表 */
    List<Register> findByDoctorId(Integer doctorId);

    /** 按操作员 id 查询 */
    List<Register> findByOperatorId(Integer operatorId);

    /** 统计某医生今日挂号数 */
    @Query("SELECT COUNT(r) FROM Register r WHERE r.doctorId = :doctorId AND r.registerTime >= :todayStart")
    long countTodayByDoctor(@Param("doctorId") Integer doctorId, @Param("todayStart") LocalDateTime todayStart);

    /** 各科室挂号量统计（用于报表柱状图） */
    @Query("SELECT r.dept.name, COUNT(r) FROM Register r WHERE r.dept IS NOT NULL GROUP BY r.dept.id, r.dept.name")
    List<Object[]> countByDept();

    /** 挂号状态分布统计（用于报表饼图） */
    @Query("SELECT r.status, COUNT(r) FROM Register r GROUP BY r.status")
    List<Object[]> countByStatus();

    /** 近 N 天挂号趋势（用于报表折线图） */
    @Query("SELECT FUNCTION('DATE', r.registerTime), COUNT(r) FROM Register r WHERE r.registerTime >= :since GROUP BY FUNCTION('DATE', r.registerTime) ORDER BY FUNCTION('DATE', r.registerTime)")
    List<Object[]> countByDaySince(@Param("since") LocalDateTime since);
}
