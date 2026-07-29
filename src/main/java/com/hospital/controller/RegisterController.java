package com.hospital.controller;

import com.hospital.pojo.Doctor;
import com.hospital.pojo.Register;
import com.hospital.pojo.User;
import com.hospital.service.DeptService;
import com.hospital.service.DoctorService;
import com.hospital.service.RegisterService;
import com.hospital.service.UserService;
import com.hospital.util.PageUtil;
import org.apache.shiro.SecurityUtils;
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
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 挂号控制器 —— 挂号 CRUD + 科室-医生联动 + 状态流转.
 */
@Controller
@RequestMapping("/reg")
public class RegisterController {

    @Autowired
    private RegisterService registerService;
    @Autowired
    private DeptService deptService;
    @Autowired
    private DoctorService doctorService;
    @Autowired
    private UserService userService;

    @RequestMapping("/list")
    public String list(Model model,
                       @RequestParam(value = "pageNum", defaultValue = "1") int pageNum,
                       @RequestParam(value = "pageSize", defaultValue = "8") int pageSize,
                       @RequestParam(value = "deptId", required = false) Integer deptId,
                       @RequestParam(value = "status", required = false) Integer status) {
        List<Register> registerList = registerService.getRegisterList();

        // 按科室筛选（内存过滤）
        if (deptId != null && deptId > 0) {
            registerList = registerList.stream()
                    .filter(r -> r.getDeptId() != null && r.getDeptId().equals(deptId))
                    .toList();
        }
        // 按状态筛选
        if (status != null) {
            registerList = registerList.stream()
                    .filter(r -> r.getStatus() != null && r.getStatus().equals(status))
                    .toList();
        }

        Sort sort = Sort.by(Sort.Direction.DESC, "id");
        Pageable pageable = PageRequest.of(pageNum - 1, pageSize, sort);
        Page<Register> pageInfo = PageUtil.listConvertToPage(registerList, pageable);

        model.addAttribute("pageInfo", pageInfo);
        model.addAttribute("deptList", deptService.getDeptList());
        model.addAttribute("deptId", deptId);
        model.addAttribute("status", status);
        return "reg/list";
    }

    @RequestMapping("/toAdd")
    public String toAdd(Model model) {
        model.addAttribute("deptList", deptService.getDeptList());
        return "reg/add";
    }

    /** AJAX 接口: 根据科室 id 返回该科室医生列表（JSON） */
    @RequestMapping("/getDoctors/{deptId}")
    @ResponseBody
    public List<Map<String, Object>> getDoctors(@PathVariable("deptId") Integer deptId) {
        List<Doctor> doctors = doctorService.getDoctorsByDeptId(deptId);
        return doctors.stream().map(d -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", d.getId());
            map.put("name", d.getName());
            map.put("title", d.getTitle());
            return map;
        }).toList();
    }

    @RequestMapping("/add")
    public String add(Register register) {
        Object principal = SecurityUtils.getSubject().getPrincipal();
        if (principal instanceof User) {
            register.setOperatorId(((User) principal).getId());
        }
        registerService.create(register);
        return "redirect:/reg/list";
    }

    @RequestMapping("/toEdit/{id}")
    public String toEdit(@PathVariable("id") int id, Model model) {
        model.addAttribute("reg", registerService.getRegisterByID(id));
        model.addAttribute("deptList", deptService.getDeptList());
        return "reg/edit";
    }

    @RequestMapping("/edit")
    public String edit(Register register) {
        registerService.update(register);
        return "redirect:/reg/list";
    }

    /** 状态流转 */
    @RequestMapping("/updateStatus")
    public String updateStatus(@RequestParam("id") Integer id,
                               @RequestParam("status") Integer newStatus) {
        Object principal = SecurityUtils.getSubject().getPrincipal();
        User operator = null;
        if (principal instanceof User) {
            operator = (User) principal;
        }
        if (operator == null) {
            return "redirect:/user/toLogin";
        }
        try {
            registerService.updateStatus(id, newStatus, operator);
        } catch (RuntimeException e) {
            throw e;
        }
        return "redirect:/reg/list";
    }

    @RequestMapping("/delete/{id}")
    public String delete(@PathVariable("id") int id) {
        registerService.delete(id);
        return "redirect:/reg/list";
    }
}
