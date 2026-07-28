package com.hospital.config;

import org.apache.shiro.SecurityUtils;
import org.apache.shiro.authc.credential.HashedCredentialsMatcher;
import org.apache.shiro.spring.web.ShiroFilterFactoryBean;
import org.apache.shiro.web.mgt.DefaultWebSecurityManager;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Shiro 安全管理配置.
 * <p>三部分: ① Realm(认证授权) ② SecurityManager ③ FilterFactoryBean(过滤链).</p>
 */
@Configuration
public class ShiroConfig {

    @Bean
    public MyRealm myRealm() {
        return new MyRealm();
    }

    @Bean(name = "securityManager")
    public DefaultWebSecurityManager securityManager(@Qualifier("myRealm") MyRealm myRealm) {
        DefaultWebSecurityManager manager = new DefaultWebSecurityManager();
        manager.setRealm(myRealm);
        SecurityUtils.setSecurityManager(manager);
        return manager;
    }

    @Bean
    public ShiroFilterFactoryBean shiroFilter(@Qualifier("securityManager") DefaultWebSecurityManager securityManager) {
        ShiroFilterFactoryBean bean = new ShiroFilterFactoryBean();
        bean.setSecurityManager(securityManager);
        bean.setLoginUrl("/user/toLogin");
        bean.setSuccessUrl("/user/dashboard");
        bean.setUnauthorizedUrl("/user/unauthorized");

        Map<String, String> map = new LinkedHashMap<>();

        // ===== 登录 / 登出 / 静态资源 / 未授权页 放行 =====
        map.put("/user/toLogin", "anon");
        map.put("/user/login", "anon");
        map.put("/user/unauthorized", "anon");
        map.put("/user/logout", "logout");
        map.put("/webjars/**", "anon");
        map.put("/css/**", "anon");
        map.put("/js/**", "anon");
        map.put("/upload/**", "anon");
        map.put("/favicon.ico", "anon");

        // ===== 用户管理 =====
        map.put("/user/list", "perms[user:list]");
        map.put("/user/toAdd", "perms[user:toAdd]");
        map.put("/user/add", "perms[user:add]");
        map.put("/user/toEdit/**", "perms[user:toEdit]");
        map.put("/user/edit", "perms[user:edit]");
        map.put("/user/delete/**", "perms[user:delete]");

        // ===== 科室管理 =====
        map.put("/dept/list", "perms[dept:list]");
        map.put("/dept/toAdd", "perms[dept:toAdd]");
        map.put("/dept/add", "perms[dept:add]");
        map.put("/dept/toEdit/**", "perms[dept:toEdit]");
        map.put("/dept/edit", "perms[dept:edit]");
        map.put("/dept/delete/**", "perms[dept:delete]");

        // ===== 医生管理 =====
        map.put("/doctor/list", "perms[doctor:list]");
        map.put("/doctor/toAdd", "perms[doctor:toAdd]");
        map.put("/doctor/add", "perms[doctor:add]");
        map.put("/doctor/toEdit/**", "perms[doctor:toEdit]");
        map.put("/doctor/edit", "perms[doctor:edit]");
        map.put("/doctor/delete/**", "perms[doctor:delete]");

        // ===== 挂号管理 =====
        map.put("/reg/list", "perms[reg:list]");
        map.put("/reg/toAdd", "perms[reg:toAdd]");
        map.put("/reg/add", "perms[reg:add]");
        map.put("/reg/toEdit/**", "perms[reg:toEdit]");
        map.put("/reg/edit", "perms[reg:edit]");
        map.put("/reg/delete/**", "perms[reg:delete]");
        map.put("/reg/getDoctors/**", "perms[reg:toAdd]");

        // ===== 数据报表 =====
        map.put("/report/**", "perms[reg:list]");

        // ===== 其余请求需登录 =====
        map.put("/**", "authc");

        bean.setFilterChainDefinitionMap(map);
        return bean;
    }

    /** Thymeleaf Shiro 方言 */
    @Bean
    public ShiroDialect shiroDialect() {
        return new ShiroDialect();
    }

    /**
     * 密码加密规则(知识展示, 默认未启用).
     */
    @Bean
    public HashedCredentialsMatcher hashedCredentialsMatcher() {
        HashedCredentialsMatcher matcher = new HashedCredentialsMatcher();
        matcher.setHashAlgorithmName("SHA-256");
        matcher.setHashIterations(2);
        return matcher;
    }
}
