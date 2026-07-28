package com.hospital.controller;

import com.hospital.pojo.Dept;
import com.hospital.pojo.Role;
import com.hospital.pojo.User;
import com.hospital.service.DeptService;
import com.hospital.service.DoctorService;
import com.hospital.service.RegisterService;
import com.hospital.service.UserService;
import com.hospital.util.PageUtil;
import org.apache.shiro.SecurityUtils;
import org.apache.shiro.authc.IncorrectCredentialsException;
import org.apache.shiro.authc.UnknownAccountException;
import org.apache.shiro.authc.UsernamePasswordToken;
import org.apache.shiro.subject.Subject;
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

import javax.servlet.http.HttpSession;
import java.util.List;

/**
 * 用户控制器 —— 登录/登出/仪表盘/用户管理.
 */
@Controller
@RequestMapping("/user")
public class UserController {

    @Autowired
    private UserService userService;
    @Autowired
    private DeptService deptService;
    @Autowired
    private DoctorService doctorService;
    @Autowired
    private RegisterService registerService;

    // ===================== 登录 / 登出 / 未授权 =====================

    @RequestMapping("/toLogin")
    public String toLogin() {
        return "login";
    }

    @RequestMapping("/login")
    public String login(String name, String password, Model model) {
        UsernamePasswordToken token = new UsernamePasswordToken(name, password);
        Subject subject = SecurityUtils.getSubject();
        try {
            subject.login(token);
            return "redirect:/user/dashboard";
        } catch (UnknownAccountException e) {
            model.addAttribute("msg", "用户名不存在");
        } catch (IncorrectCredentialsException e) {
            model.addAttribute("msg", "密码错误");
        } catch (Exception e) {
            model.addAttribute("msg", "登录失败:" + e.getMessage());
        }
        model.addAttribute("name", name);
        return "login";
    }

    @RequestMapping("/logout")
    public String logout() {
        SecurityUtils.getSubject().logout();
        return "redirect:/user/toLogin";
    }

    @RequestMapping("/unauthorized")
    public String unauthorized() {
        return "unauthorized";
    }

    /** 仪表盘 */
    @RequestMapping("/dashboard")
    public String dashboard(Model model) {
        model.addAttribute("regCount", registerService.count());
        model.addAttribute("doctorCount", doctorService.count());
        model.addAttribute("deptCount", deptService.count());
        model.addAttribute("todayCount", registerService.countToday());
        return "dashboard";
    }

    // ===================== 用户管理 CRUD =====================

    @RequestMapping("/list")
    public String list(Model model,
                       @RequestParam(value = "pageNum", defaultValue = "1") int pageNum,
                       @RequestParam(value = "pageSize", defaultValue = "5") int pageSize) {
        List<User> userList = userService.getUserList();
        List<Dept> deptList = deptService.getDeptList();
        Sort sort = Sort.by(Sort.Direction.ASC, "id");
        Pageable pageable = PageRequest.of(pageNum - 1, pageSize, sort);
        Page<User> pageInfo = PageUtil.listConvertToPage(userList, pageable);

        model.addAttribute("pageInfo", pageInfo);
        model.addAttribute("deptList", deptList);
        return "user/list";
    }

    @RequestMapping("/toAdd")
    public String toAdd(Model model) {
        model.addAttribute("deptList", deptService.getDeptList());
        return "user/add";
    }

    @RequestMapping("/add")
    public String add(User user) {
        userService.add(user);
        return "redirect:/user/list";
    }

    @RequestMapping("/toEdit/{id}")
    public String toEdit(@PathVariable("id") int id, Model model) {
        model.addAttribute("user", userService.getUserByID(id));
        model.addAttribute("deptList", deptService.getDeptList());
        return "user/edit";
    }

    @RequestMapping("/edit")
    public String edit(User user) {
        userService.update(user);
        return "redirect:/user/list";
    }

    @RequestMapping("/delete/{id}")
    public String delete(@PathVariable("id") int id) {
        userService.delete(id);
        return "redirect:/user/list";
    }
}
