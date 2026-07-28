package com.hospital.service;

import com.hospital.pojo.Dept;

import java.util.List;

public interface DeptService {

    List<Dept> getDeptList();

    Dept getDeptByID(int id);

    void add(Dept dept);

    void update(Dept dept);

    /** 逻辑删除 */
    void delete(int id);

    long count();
}
