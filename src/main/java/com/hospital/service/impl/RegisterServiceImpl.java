package com.hospital.service.impl;

import com.hospital.pojo.Doctor;
import com.hospital.pojo.Register;
import com.hospital.pojo.User;
import com.hospital.repository.DoctorRepository;
import com.hospital.repository.RegisterRepository;
import com.hospital.service.RegisterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class RegisterServiceImpl implements RegisterService {

    @Autowired
    private RegisterRepository registerRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Override
    public List<Register> getRegisterList() {
        return registerRepository.findAll();
    }

    @Override
    public Register getRegisterByID(int id) {
        return registerRepository.findById(id).orElse(null);
    }

    @Override
    @Transactional
    public Register create(Register register) {
        // 1. 校验医生有效性
        Doctor doctor = doctorRepository.findById(register.getDoctorId()).orElse(null);
        if (doctor == null || doctor.getDeleted() == 1) {
            throw new RuntimeException("所选医生不存在或已停诊");
        }

        // 2. 计算今日排队序号
        LocalDateTime todayStart = LocalDateTime.of(LocalDate.now(), LocalTime.MIN);
        long todayCount = registerRepository.countTodayByDoctor(register.getDoctorId(), todayStart);
        int seqNo = (int) todayCount + 1;

        // 3. 检查是否超过每日最大接诊量
        if (seqNo > doctor.getMaxPatients()) {
            throw new RuntimeException("该医生今日号已满（最大" + doctor.getMaxPatients() + "人），请选择其他医生");
        }

        // 4. 设置挂号信息
        LocalDateTime now = LocalDateTime.now();
        register.setSequenceNo(seqNo);
        register.setStatus(0);  // 待就诊
        register.setRegisterTime(now);
        register.setCreatetime(now);
        register.setUpdatetime(now);
        if (register.getVersion() == null) register.setVersion(1);
        if (register.getDeleted() == null) register.setDeleted(0);
        if (register.getFee() == null) register.setFee(BigDecimal.valueOf(15.00));

        return registerRepository.save(register);
    }

    @Override
    @Transactional
    public void update(Register register) {
        Register existing = registerRepository.findById(register.getId()).orElse(null);
        if (existing == null) return;
        existing.setPatientName(register.getPatientName());
        existing.setPatientPhone(register.getPatientPhone());
        existing.setPatientIdCard(register.getPatientIdCard());
        existing.setDeptId(register.getDeptId());
        existing.setDoctorId(register.getDoctorId());
        existing.setRegisterTime(register.getRegisterTime());
        existing.setSequenceNo(register.getSequenceNo());
        existing.setStatus(register.getStatus());
        existing.setFee(register.getFee());
        existing.setRemark(register.getRemark());
        existing.setOperatorId(register.getOperatorId());
        existing.setUpdatetime(LocalDateTime.now());
        registerRepository.save(existing);
    }

    @Override
    @Transactional
    public void updateStatus(Integer id, Integer newStatus, User operator) {
        Register register = registerRepository.findById(id).orElse(null);
        if (register == null) {
            throw new RuntimeException("挂号记录不存在");
        }

        Integer currentStatus = register.getStatus();
        Integer operatorRoleId = operator.getRoleId();

        // 角色 1=管理员, 2=挂号员, 3=医生
        if (operatorRoleId == 1) {
            // 管理员：全部状态可操作
            register.setStatus(newStatus);
        } else if (operatorRoleId == 2) {
            // 挂号员：只能取消（0→3）
            if (currentStatus == 0 && newStatus == 3) {
                register.setStatus(newStatus);
            } else {
                throw new RuntimeException("挂号员只能取消待就诊的挂号");
            }
        } else if (operatorRoleId == 3) {
            // 医生：只能操作分配给自己的挂号（通过 realName 匹配 doctor.name 建立映射）
            Doctor selfDoctor = doctorRepository.findByName(operator.getRealName());
            if (selfDoctor == null || !selfDoctor.getId().equals(register.getDoctorId())) {
                throw new RuntimeException("医生只能操作分配给自己的挂号");
            }
            // 状态流转：0→1→2
            if (currentStatus == 0 && newStatus == 1) {
                register.setStatus(newStatus);  // 待诊→就诊中
            } else if (currentStatus == 1 && newStatus == 2) {
                register.setStatus(newStatus);  // 就诊中→已完成
            } else {
                throw new RuntimeException("医生只能执行 待诊→就诊中→已完成 的状态流转");
            }
        } else {
            throw new RuntimeException("无权限修改挂号状态");
        }

        register.setUpdatetime(LocalDateTime.now());
        registerRepository.save(register);
    }

    @Override
    @Transactional
    public void delete(int id) {
        registerRepository.findById(id).ifPresent(r -> {
            r.setDeleted(1);
            r.setUpdatetime(LocalDateTime.now());
            registerRepository.save(r);
        });
    }

    @Override
    public long count() {
        return registerRepository.count();
    }

    @Override
    public long countToday() {
        // 统计今日所有挂号数
        LocalDateTime todayStart = LocalDateTime.of(LocalDate.now(), LocalTime.MIN);
        return registerRepository.findAll().stream()
                .filter(r -> r.getRegisterTime() != null && r.getRegisterTime().isAfter(todayStart))
                .count();
    }

    @Override
    public List<Map<String, Object>> countByDept() {
        List<Object[]> rows = registerRepository.countByDept();
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : rows) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("name", row[0]);
            item.put("value", row[1]);
            result.add(item);
        }
        return result;
    }

    @Override
    public List<Map<String, Object>> countByStatus() {
        List<Object[]> rows = registerRepository.countByStatus();
        List<Map<String, Object>> result = new ArrayList<>();
        String[] statusNames = {"待就诊", "就诊中", "已完成", "已取消"};
        for (Object[] row : rows) {
            if (row[0] == null) continue;
            int status = ((Number) row[0]).intValue();
            if (status < 0 || status >= statusNames.length) continue;
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("name", statusNames[status]);
            item.put("value", row[1]);
            result.add(item);
        }
        return result;
    }

    @Override
    public List<Map<String, Object>> trendByDay(int days) {
        LocalDateTime since = LocalDateTime.now().minusDays(days);
        List<Object[]> rows = registerRepository.countByDaySince(since);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : rows) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("date", row[0] != null ? row[0].toString() : "");
            item.put("value", row[1]);
            result.add(item);
        }
        return result;
    }
}
