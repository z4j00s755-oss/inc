package com.hospital.service.impl;

import com.hospital.pojo.Doctor;
import com.hospital.repository.DoctorRepository;
import com.hospital.service.DoctorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DoctorServiceImpl implements DoctorService {

    @Autowired
    private DoctorRepository doctorRepository;

    @Override
    public List<Doctor> getDoctorList() {
        return doctorRepository.findAll(Sort.by(Sort.Direction.ASC, "id"));
    }

    @Override
    public Doctor getDoctorByID(int id) {
        return doctorRepository.findById(id).orElse(null);
    }

    @Override
    @Cacheable(value = "doctor:byDept", key = "#deptId", unless = "#result.isEmpty()")
    public List<Doctor> getDoctorsByDeptId(Integer deptId) {
        return doctorRepository.findByDeptId(deptId, Sort.by(Sort.Direction.ASC, "id"));
    }

    @Override
    @Transactional
    public void add(Doctor doctor) {
        LocalDateTime now = LocalDateTime.now();
        doctor.setCreatetime(now);
        doctor.setUpdatetime(now);
        if (doctor.getVersion() == null) doctor.setVersion(1);
        if (doctor.getDeleted() == null) doctor.setDeleted(0);
        if (doctor.getMaxPatients() == null) doctor.setMaxPatients(30);
        doctorRepository.save(doctor);
    }

    @Override
    @Transactional
    @CacheEvict(value = "doctor:byDept", allEntries = true)
    public void update(Doctor doctor) {
        Doctor existing = doctorRepository.findById(doctor.getId()).orElse(null);
        if (existing == null) return;
        existing.setName(doctor.getName());
        existing.setTitle(doctor.getTitle());
        existing.setSpecialty(doctor.getSpecialty());
        existing.setDeptId(doctor.getDeptId());
        existing.setPhone(doctor.getPhone());
        existing.setSchedule(doctor.getSchedule());
        existing.setMaxPatients(doctor.getMaxPatients());
        if (doctor.getAvatar() != null) {
            existing.setAvatar(doctor.getAvatar());
        }
        existing.setUpdatetime(LocalDateTime.now());
        doctorRepository.save(existing);
    }

    @Override
    @Transactional
    @CacheEvict(value = "doctor:byDept", allEntries = true)
    public void delete(int id) {
        doctorRepository.findById(id).ifPresent(d -> {
            d.setDeleted(1);
            d.setUpdatetime(LocalDateTime.now());
            doctorRepository.save(d);
        });
    }

    @Override
    public long count() {
        return doctorRepository.count();
    }
}
