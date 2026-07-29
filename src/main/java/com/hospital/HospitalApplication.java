package com.hospital;

import com.hospital.desktop.DesktopApp;
import javafx.application.Application;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;

/**
 * 医院门诊挂号管理系统 —— 启动类.
 * <p>桌面模式: Spring Boot 在后台线程启动内嵌 Tomcat, 主线程启动 JavaFX 窗口.</p>
 */
@SpringBootApplication
public class HospitalApplication {

    private static ConfigurableApplicationContext context;

    public static void main(String[] args) {
        boolean headless = Boolean.parseBoolean(System.getProperty("app.headless", "false"));

        if (headless) {
            // 纯 Web 模式:仅启动 Spring Boot,不启动 JavaFX
            context = SpringApplication.run(HospitalApplication.class, args);
            System.out.println("\n==== 医院门诊挂号管理系统 服务就绪 (Web 模式) ====\n");
            // 主线程不退出,等待 Spring Boot 上下文关闭
            Runtime.getRuntime().addShutdownHook(new Thread(() -> {
                if (context != null) context.close();
            }));
            try {
                Thread.currentThread().join();
            } catch (InterruptedException ignored) {
            }
        } else {
            // 桌面模式:Spring Boot 在后台线程启动,主线程启动 JavaFX 窗口
            Thread bootThread = new Thread(() -> {
                context = SpringApplication.run(HospitalApplication.class, args);
                System.out.println("\n==== 医院门诊挂号管理系统 服务就绪 ====");
                System.out.println("==== 桌面窗口启动中... ====\n");
            }, "spring-boot");
            bootThread.setDaemon(true);
            bootThread.start();

            // 主线程启动 JavaFX 桌面窗口
            Application.launch(DesktopApp.class);
        }
    }

    /** JavaFX 窗口关闭时关闭 Spring Boot */
    public static void shutdown() {
        if (context != null) {
            context.close();
        }
    }
}
