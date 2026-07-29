package com.hospital.service.impl;

import com.hospital.pojo.User;
import com.hospital.repository.UserRepository;
import com.hospital.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Override
    public User getUserByName(String name) {
        return userRepository.findByName(name).orElse(null);
    }

    @Override
    public User getUserByID(int id) {
        return userRepository.findById(id).orElse(null);
    }

    @Override
    public List<User> getUserList() {
        return userRepository.findAll(Sort.by(Sort.Direction.ASC, "id"));
    }

    @Override
    @Transactional
    public void add(User user) {
        LocalDateTime now = LocalDateTime.now();
        user.setCreatetime(now);
        user.setUpdatetime(now);
        if (user.getVersion() == null) user.setVersion(1);
        if (user.getDeleted() == null) user.setDeleted(0);
        userRepository.save(user);
    }

    @Override
    @Transactional
    public void update(User user) {
        User existing = userRepository.findById(user.getId()).orElse(null);
        if (existing == null) return;
        existing.setName(user.getName());
        existing.setPassword(user.getPassword());
        existing.setRealName(user.getRealName());
        existing.setPhone(user.getPhone());
        existing.setSex(user.getSex());
        existing.setRoleId(user.getRoleId());
        existing.setDeptId(user.getDeptId());
        existing.setUpdatetime(LocalDateTime.now());
        userRepository.save(existing);
    }

    @Override
    @Transactional
    public void delete(int id) {
        userRepository.findById(id).ifPresent(u -> {
            u.setDeleted(1);
            u.setUpdatetime(LocalDateTime.now());
            userRepository.save(u);
        });
    }

    @Override
    public long count() {
        return userRepository.count();
    }
}
