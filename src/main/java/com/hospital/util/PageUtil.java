package com.hospital.util;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;

import java.util.List;

/**
 * 分页工具: 把内存 List 切片为 Spring Data 的 {@link Page}.
 */
public final class PageUtil {

    private PageUtil() {}

    public static <T> Page<T> listConvertToPage(List<T> list, Pageable pageable) {
        int total = list.size();
        int start = (int) Math.min(pageable.getOffset(), total);
        int end = Math.min(start + pageable.getPageSize(), total);
        List<T> sub = list.subList(start, end);
        return new PageImpl<>(sub, pageable, total);
    }
}
