package com.hospital.desktop;

import javafx.application.Application;
import javafx.concurrent.Worker;
import javafx.scene.Scene;
import javafx.scene.web.WebEngine;
import javafx.scene.web.WebView;
import javafx.stage.Stage;

import com.hospital.HospitalApplication;

import java.net.HttpURLConnection;
import java.net.URL;

/**
 * 桌面窗口 —— 用 JavaFX WebView 包装 Web 应用.
 * <p>等待 Spring Boot 内嵌 Tomcat 就绪后, 在桌面窗口中加载本地页面.</p>
 */
public class DesktopApp extends Application {

    private static final String HOME_URL = "http://localhost:8080/";

    @Override
    public void start(Stage stage) {
        WebView webView = new WebView();
        // 启用缓存, 减少页面导航时的重复资源加载
        webView.setCache(true);
        // 限制字体平滑, 提升 WebView 渲染性能
        webView.setFontScale(1.0);
        WebEngine engine = webView.getEngine();
        engine.setJavaScriptEnabled(true);

        // 在标题栏显示页面标题
        engine.getLoadWorker().stateProperty().addListener((obs, old, state) -> {
            if (state == Worker.State.SUCCEEDED) {
                String title = engine.getTitle();
                stage.setTitle(title != null && !title.isEmpty() ? title : "医院门诊挂号管理系统");
            }
        });

        // 等待 Spring Boot 启动完成再加载
        new Thread(() -> {
            for (int i = 0; i < 60; i++) {  // 最多等 60 秒
                if (isServerReady()) {
                    javafx.application.Platform.runLater(() -> engine.load(HOME_URL));
                    return;
                }
                try { Thread.sleep(1000); } catch (InterruptedException ignored) {}
            }
            javafx.application.Platform.runLater(() ->
                    engine.loadContent("<h3>服务启动失败, 请检查日志</h3>", "text/html"));
        }).start();

        stage.setScene(new Scene(webView, 1280, 820));
        stage.setTitle("医院门诊挂号管理系统");
        // 窗口关闭时同步关闭 Spring Boot
        stage.setOnCloseRequest(e -> HospitalApplication.shutdown());
        stage.show();
    }

    /** 探测 Spring Boot 是否就绪 */
    private boolean isServerReady() {
        try {
            HttpURLConnection conn = (HttpURLConnection) new URL(HOME_URL).openConnection();
            conn.setConnectTimeout(1500);
            conn.setInstanceFollowRedirects(false);
            conn.setRequestMethod("GET");
            int code = conn.getResponseCode();
            return code > 0;  // 302/200 均视为就绪
        } catch (Exception e) {
            return false;
        }
    }
}
