package com.hospital.controller;

import com.hospital.pojo.Dept;
import com.hospital.service.DeptService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;

/**
 * 科室控制器 —— 科室 CRUD.
 */
@Controller
@RequestMapping("/dept")
public class DeptController {

    @Autowired
    private DeptService deptService;

    @RequestMapping("/list")
    public String list(Model model,
                       @RequestParam(value = "keyword", required = false) String keyword) {
        model.addAttribute("depList", deptService.getDeptList());
        model.addAttribute("keyword", keyword);
        return "dept/list";
    }

    @RequestMapping("/toAdd")
    public String toAdd() {
        return "dept/add";
    }

    @RequestMapping("/add")
    public String add(Dept dept) {
        deptService.add(dept);
        return "redirect:/dept/list";
    }

    @RequestMapping("/toEdit/{id}")
    public String toEdit(@PathVariable("id") int id, Model model) {
        model.addAttribute("dept", deptService.getDeptByID(id));
        return "dept/edit";
    }

    @RequestMapping("/edit")
    public String edit(Dept dept) {
        deptService.update(dept);
        return "redirect:/dept/list";
    }

    @RequestMapping("/delete/{id}")
    public String delete(@PathVariable("id") int id) {
        deptService.delete(id);
        return "redirect:/dept/list";
    }
}
