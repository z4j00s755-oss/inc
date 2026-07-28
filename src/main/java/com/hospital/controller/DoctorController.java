package com.hospital.controller;

import com.hospital.pojo.Doctor;
import com.hospital.service.DeptService;
import com.hospital.service.DoctorService;
import com.hospital.util.PageUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.util.List;
import java.util.UUID;

/**
 * 医生控制器 —— 医生 CRUD + 头像上传.
 */
@Controller
@RequestMapping("/doctor")
public class DoctorController {

    @Autowired
    private DoctorService doctorService;
    @Autowired
    private DeptService deptService;

    @RequestMapping("/list")
    public String list(Model model,
                       @RequestParam(value = "pageNum", defaultValue = "1") int pageNum,
                       @RequestParam(value = "pageSize", defaultValue = "5") int pageSize,
                       @RequestParam(value = "deptId", required = false) Integer deptId) {
        List<Doctor> doctorList;
        if (deptId != null && deptId > 0) {
            doctorList = doctorService.getDoctorsByDeptId(deptId);
        } else {
            doctorList = doctorService.getDoctorList();
        }
        Sort sort = Sort.by(Sort.Direction.ASC, "id");
        Pageable pageable = PageRequest.of(pageNum - 1, pageSize, sort);
        Page<Doctor> pageInfo = PageUtil.listConvertToPage(doctorList, pageable);

        model.addAttribute("pageInfo", pageInfo);
        model.addAttribute("deptList", deptService.getDeptList());
        model.addAttribute("deptId", deptId);
        return "doctor/list";
    }

    @RequestMapping("/toAdd")
    public String toAdd(Model model) {
        model.addAttribute("deptList", deptService.getDeptList());
        return "doctor/add";
    }

    @RequestMapping("/add")
    public String add(Doctor doctor,
                      @RequestParam(value = "avatarFile", required = false) MultipartFile avatarFile) {
        // 处理头像上传
        if (avatarFile != null && !avatarFile.isEmpty()) {
            String avatarPath = saveAvatar(avatarFile);
            doctor.setAvatar(avatarPath);
        }
        doctorService.add(doctor);
        return "redirect:/doctor/list";
    }

    @RequestMapping("/toEdit/{id}")
    public String toEdit(@PathVariable("id") int id, Model model) {
        model.addAttribute("doctor", doctorService.getDoctorByID(id));
        model.addAttribute("deptList", deptService.getDeptList());
        return "doctor/edit";
    }

    @RequestMapping("/edit")
    public String edit(Doctor doctor,
                       @RequestParam(value = "avatarFile", required = false) MultipartFile avatarFile) {
        if (avatarFile != null && !avatarFile.isEmpty()) {
            String avatarPath = saveAvatar(avatarFile);
            doctor.setAvatar(avatarPath);
        }
        doctorService.update(doctor);
        return "redirect:/doctor/list";
    }

    @RequestMapping("/delete/{id}")
    public String delete(@PathVariable("id") int id) {
        doctorService.delete(id);
        return "redirect:/doctor/list";
    }

    /** 保存头像到项目根目录下的 upload/ 目录 */
    private String saveAvatar(MultipartFile file) {
        try {
            String originalName = file.getOriginalFilename();
            String suffix = originalName != null && originalName.contains(".")
                    ? originalName.substring(originalName.lastIndexOf(".")) : ".jpg";
            String fileName = UUID.randomUUID().toString() + suffix;
            // 使用绝对路径，确保在不同运行方式下都能正确创建目录
            String userDir = System.getProperty("user.dir");
            File uploadDir = new File(userDir, "upload");
            if (!uploadDir.exists()) {
                boolean created = uploadDir.mkdirs();
                if (!created) {
                    throw new RuntimeException("无法创建上传目录: " + uploadDir.getAbsolutePath());
                }
            }
            File dest = new File(uploadDir, fileName);
            file.transferTo(dest);
            return "/upload/" + fileName;
        } catch (IOException e) {
            throw new RuntimeException("头像上传失败: " + e.getMessage());
        }
    }
}
