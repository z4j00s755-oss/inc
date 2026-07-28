package com.hospital.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Spring MVC 配置.
 * <p>① 路由器: 根路径重定向到登录页;
 * ② 拦截器: 注册 LoginHandlerInterceptor;
 * ③ 静态资源: 映射 /upload/** 到本地 upload 目录（医生头像等上传文件）.</p>
 */
@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addRedirectViewController("/", "/user/toLogin");
        registry.addRedirectViewController("/index.html", "/user/toLogin");
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(new LoginHandlerInterceptor())
                .addPathPatterns("/**")
                .excludePathPatterns(
                        "/user/toLogin",
                        "/user/login",
                        "/user/unauthorized",
                        "/webjars/**",
                        "/css/**",
                        "/js/**",
                        "/upload/**",
                        "/favicon.ico"
                );
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 映射 /upload/** 到项目根目录下的 upload/ 目录
        String userDir = System.getProperty("user.dir");
        registry.addResourceHandler("/upload/**")
                .addResourceLocations("file:" + userDir + "/upload/");
    }
}
