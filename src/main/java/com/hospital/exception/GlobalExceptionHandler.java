package com.hospital.exception;

import org.apache.shiro.authz.AuthorizationException;
import org.apache.shiro.authz.UnauthorizedException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

/**
 * 全局异常处理.
 * <p>Shiro URL 权限失败由 {@code setUnauthorizedUrl} 处理;
 * 此处兜底捕获 Controller 方法抛出的授权异常及业务异常.</p>
 * <p>权限异常 → /user/unauthorized；业务异常 → error 页（显示异常消息）.</p>
 */
@ControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler({UnauthorizedException.class, AuthorizationException.class})
    public String handleAuthorization(Exception e) {
        log.warn("未授权访问: {}", e.getMessage());
        return "redirect:/user/unauthorized";
    }

    @ExceptionHandler(RuntimeException.class)
    public String handleRuntime(RuntimeException e, Model model) {
        log.warn("业务异常: {}", e.getMessage());
        model.addAttribute("msg", e.getMessage());
        return "error";
    }
}
