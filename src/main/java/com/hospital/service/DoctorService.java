package com.hospital.service;

import com.hospital.pojo.Doctor;

import java.util.List;

public interface DoctorService {

    List<Doctor> getDoctorList();

    Doctor getDoctorByID(int id);

    /** 按科室查询医生（用于 AJAX 联动下拉） */
    List<Doctor> getDoctorsByDeptId(Integer deptId);

    void add(Doctor doctor);

    void update(Doctor doctor);

    /** 逻辑删除 */
    void delete(int id);

    long count();
}
