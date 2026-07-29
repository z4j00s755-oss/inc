package com.hospital.service.impl;

import com.hospital.pojo.Dept;
import com.hospital.repository.DeptRepository;
import com.hospital.service.DeptService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DeptServiceImpl implements DeptService {

    @Autowired
    private DeptRepository deptRepository;

    @Override
    @Cacheable(value = "dept:list", unless = "#result.isEmpty()")
    public List<Dept> getDeptList() {
        return deptRepository.findAll(Sort.by(Sort.Direction.ASC, "id"));
    }

    @Override
    public Dept getDeptByID(int id) {
        return deptRepository.findById(id).orElse(null);
    }

    @Override
    @Transactional
    @CacheEvict(value = "dept:list", allEntries = true)
    public void add(Dept dept) {
        LocalDateTime now = LocalDateTime.now();
        dept.setCreatetime(now);
        dept.setUpdatetime(now);
        if (dept.getVersion() == null) dept.setVersion(1);
        if (dept.getDeleted() == null) dept.setDeleted(0);
        deptRepository.save(dept);
    }

    @Override
    @Transactional
    @CacheEvict(value = "dept:list", allEntries = true)
    public void update(Dept dept) {
        Dept existing = deptRepository.findById(dept.getId()).orElse(null);
        if (existing == null) return;
        existing.setName(dept.getName());
        existing.setLocation(dept.getLocation());
        existing.setPhone(dept.getPhone());
        existing.setUpdatetime(LocalDateTime.now());
        deptRepository.save(existing);
    }

    @Override
    @Transactional
    @CacheEvict(value = "dept:list", allEntries = true)
    public void delete(int id) {
        deptRepository.findById(id).ifPresent(d -> {
            d.setDeleted(1);
            d.setUpdatetime(LocalDateTime.now());
            deptRepository.save(d);
        });
    }

    @Override
    public long count() {
        return deptRepository.count();
    }
}
