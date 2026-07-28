package com.hospital.service;

import com.hospital.pojo.User;

import java.util.List;

public interface UserService {

    /** 按登录名查询 —— MyRealm 认证使用 */
    User getUserByName(String name);

    /** 按 id 查询 */
    User getUserByID(int id);

    /** 查询全部用户 */
    List<User> getUserList();

    void add(User user);

    void update(User user);

    /** 逻辑删除 */
    void delete(int id);

    long count();
}
