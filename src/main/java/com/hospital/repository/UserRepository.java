package com.hospital.repository;

import com.hospital.pojo.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Integer> {

    /** 按用户名查询 —— MyRealm 认证使用 */
    Optional<User> findByName(String name);

    /** 按科室 id 查询 */
    List<User> findByDeptId(Integer deptId);
}
