package com.hospital;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 医院门诊挂号管理系统 —— 启动类.
 * <p>技术栈: Spring Boot 2.7 + Spring Data JPA + Thymeleaf + Apache Shiro + Redis.</p>
 */
@SpringBootApplication
public class HospitalApplication {

    public static void main(String[] args) {
        SpringApplication.run(HospitalApplication.class, args);
        System.out.println("\n==== 医院门诊挂号管理系统 启动完成 ====");
        System.out.println("==== 访问 http://localhost:8080/ ==== \n");
    }
}
