package com.hospital.config;

import org.apache.shiro.SecurityUtils;
import org.apache.shiro.subject.Subject;
import org.thymeleaf.context.ITemplateContext;
import org.thymeleaf.dialect.AbstractProcessorDialect;
import org.thymeleaf.engine.AttributeName;
import org.thymeleaf.model.IProcessableElementTag;
import org.thymeleaf.processor.IProcessor;
import org.thymeleaf.processor.element.AbstractAttributeTagProcessor;
import org.thymeleaf.processor.element.AbstractElementTagProcessor;
import org.thymeleaf.processor.element.IElementTagStructureHandler;
import org.thymeleaf.templatemode.TemplateMode;

import java.util.HashSet;
import java.util.Set;

/**
 * 自定义 Thymeleaf Shiro 方言.
 * <p>提供: shiro:hasPermission, shiro:lacksPermission, shiro:hasRole,
 * shiro:principal, shiro:guest, shiro:user.</p>
 */
public class ShiroDialect extends AbstractProcessorDialect {

    public ShiroDialect() {
        super("Shiro Dialect", "shiro", 1000);
    }

    @Override
    public Set<IProcessor> getProcessors(String dialectPrefix) {
        Set<IProcessor> set = new HashSet<>();
        set.add(new HasPermissionAttributeProcessor(dialectPrefix));
        set.add(new LacksPermissionAttributeProcessor(dialectPrefix));
        set.add(new HasRoleAttributeProcessor(dialectPrefix));
        set.add(new PrincipalElementProcessor(dialectPrefix));
        set.add(new GuestElementProcessor(dialectPrefix));
        set.add(new UserElementProcessor(dialectPrefix));
        return set;
    }

    private static Subject subject() {
        try {
            return SecurityUtils.getSubject();
        } catch (Exception e) {
            return null;
        }
    }

    // ===================== 属性处理器 =====================

    public static class HasPermissionAttributeProcessor extends AbstractAttributeTagProcessor {
        public HasPermissionAttributeProcessor(String prefix) {
            super(TemplateMode.HTML, prefix, null, false, "hasPermission", true, 1000, true);
        }
        @Override
        protected void doProcess(ITemplateContext ctx, IProcessableElementTag tag,
                                 AttributeName attrName, String val, IElementTagStructureHandler sh) {
            Subject s = subject();
            if (s == null || !s.isPermitted(val)) {
                sh.removeElement();
            }
        }
    }

    public static class LacksPermissionAttributeProcessor extends AbstractAttributeTagProcessor {
        public LacksPermissionAttributeProcessor(String prefix) {
            super(TemplateMode.HTML, prefix, null, false, "lacksPermission", true, 1000, true);
        }
        @Override
        protected void doProcess(ITemplateContext ctx, IProcessableElementTag tag,
                                 AttributeName attrName, String val, IElementTagStructureHandler sh) {
            Subject s = subject();
            if (s != null && s.isPermitted(val)) {
                sh.removeElement();
            }
        }
    }

    public static class HasRoleAttributeProcessor extends AbstractAttributeTagProcessor {
        public HasRoleAttributeProcessor(String prefix) {
            super(TemplateMode.HTML, prefix, null, false, "hasRole", true, 1000, true);
        }
        @Override
        protected void doProcess(ITemplateContext ctx, IProcessableElementTag tag,
                                 AttributeName attrName, String val, IElementTagStructureHandler sh) {
            Subject s = subject();
            if (s == null || !s.hasRole(val)) {
                sh.removeElement();
            }
        }
    }

    // ===================== 元素标签处理器 =====================

    public static class PrincipalElementProcessor extends AbstractElementTagProcessor {
        public PrincipalElementProcessor(String prefix) {
            super(TemplateMode.HTML, prefix, "principal", true, null, false, 1000);
        }
        @Override
        protected void doProcess(ITemplateContext ctx, IProcessableElementTag tag,
                                 IElementTagStructureHandler sh) {
            Subject s = subject();
            Object p = s != null ? s.getPrincipal() : null;
            String text = "";
            if (p != null) {
                String prop = tag.getAttributeValue("property");
                text = (prop != null && !prop.isEmpty()) ? stringOf(readProperty(p, prop)) : stringOf(p);
            }
            sh.setBody(text, false);
        }
    }

    public static class GuestElementProcessor extends AbstractElementTagProcessor {
        public GuestElementProcessor(String prefix) {
            super(TemplateMode.HTML, prefix, "guest", true, null, false, 1000);
        }
        @Override
        protected void doProcess(ITemplateContext ctx, IProcessableElementTag tag,
                                 IElementTagStructureHandler sh) {
            Subject s = subject();
            if (s != null && s.getPrincipal() != null) {
                sh.removeElement();
            }
        }
    }

    public static class UserElementProcessor extends AbstractElementTagProcessor {
        public UserElementProcessor(String prefix) {
            super(TemplateMode.HTML, prefix, "user", true, null, false, 1000);
        }
        @Override
        protected void doProcess(ITemplateContext ctx, IProcessableElementTag tag,
                                 IElementTagStructureHandler sh) {
            Subject s = subject();
            if (s == null || s.getPrincipal() == null) {
                sh.removeElement();
            }
        }
    }

    // ===================== 反射工具 =====================

    private static Object readProperty(Object bean, String name) {
        try {
            String getter = "get" + Character.toUpperCase(name.charAt(0)) + name.substring(1);
            return bean.getClass().getMethod(getter).invoke(bean);
        } catch (Exception e) {
            return null;
        }
    }

    private static String stringOf(Object o) {
        return o == null ? "" : String.valueOf(o);
    }
}
