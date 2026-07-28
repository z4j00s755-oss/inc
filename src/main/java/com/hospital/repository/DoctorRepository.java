package com.hospital.repository;

import com.hospital.pojo.Doctor;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Integer> {

    /** 按科室查询医生列表 */
    List<Doctor> findByDeptId(Integer deptId);

    /** 按科室查询医生列表（排序） */
    List<Doctor> findByDeptId(Integer deptId, Sort sort);
}
