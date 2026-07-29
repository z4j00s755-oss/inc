package com.hospital;

import org.springframework.boot.SpringApplication;

/**
 * 临时 Web 启动类 (仅用于无桌面环境测试,不启动 JavaFX).
 */
public class WebOnlyLauncher {
    public static void main(String[] args) {
        SpringApplication.run(HospitalApplication.class, args);
    }
}
