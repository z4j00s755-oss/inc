package com.hospital.controller;

import com.hospital.service.RegisterService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

import java.util.List;
import java.util.Map;

/**
 * 数据报表控制器 —— ECharts JSON API.
 */
@Controller
@RequestMapping("/report")
public class ReportController {

    @Autowired
    private RegisterService registerService;

    /** 报表页面 */
    @RequestMapping("/page")
    public String page() {
        return "report/index";
    }

    /** 各科室挂号量（柱状图） */
    @RequestMapping("/deptCount")
    @ResponseBody
    public List<Map<String, Object>> deptCount() {
        return registerService.countByDept();
    }

    /** 挂号状态分布（饼图） */
    @RequestMapping("/statusDist")
    @ResponseBody
    public List<Map<String, Object>> statusDist() {
        return registerService.countByStatus();
    }

    /** 近 7 天挂号趋势（折线图） */
    @RequestMapping("/trend")
    @ResponseBody
    public List<Map<String, Object>> trend() {
        return registerService.trendByDay(7);
    }
}
