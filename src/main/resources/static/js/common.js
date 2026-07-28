/* ============================================================
   通用交互脚本:涟漪、Toast、确认弹窗、滚动入场、数字滚动
   依赖 jQuery 3.7
   ============================================================ */
$(function () {

    // ---- 1. 按钮 / 菜单 涟漪效果 ----
    $(document).on('click', '.btn, .menu-item', function (e) {
        const $btn = $(this);
        if ($btn.find('.ripple-circle').length) return;
        const offset = $btn.offset();
        const x = e.pageX - offset.left;
        const y = e.pageY - offset.top;
        const size = Math.max($btn.outerWidth(), $btn.outerHeight());
        const $ripple = $('<span class="ripple-circle"></span>').css({
            width: size, height: size, left: x - size / 2, top: y - size / 2
        });
        $btn.append($ripple);
        setTimeout(() => $ripple.remove(), 600);
    });

    // ---- 2. 滚动入场(IntersectionObserver)----
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && reveals.length) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry, i) => {
                if (entry.isIntersecting) {
                    setTimeout(() => entry.target.classList.add('in-view'), i * 60);
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        reveals.forEach(el => io.observe(el));
    } else {
        $('.reveal').addClass('in-view');
    }

    // ---- 3. 数字 CountUp ----
    $('.count-up').each(function () {
        const $el = $(this);
        const target = parseInt($el.data('target'), 10) || 0;
        $({ n: 0 }).animate({ n: target }, {
            duration: 1100,
            easing: 'swing',
            step: function () { $el.text(Math.floor(this.n)); },
            complete: function () { $el.text(target); }
        });
    });

    // ---- 4. Toast 通知 ----
    // 用法:AppToast.show('保存成功', 'success');
    window.AppToast = {
        show(text, type) {
            let $c = $('.toast-container');
            if (!$c.length) { $c = $('<div class="toast-container"></div>').appendTo('body'); }
            const icon = type === 'success' ? 'bi-check-circle-fill'
                : type === 'error' ? 'bi-x-circle-fill' : 'bi-info-circle-fill';
            const $t = $(`<div class="app-toast ${type || ''}"><i class="bi ${icon}"></i><span>${text}</span></div>`);
            $c.append($t);
            setTimeout(() => { $t.addClass('fade-out'); setTimeout(() => $t.remove(), 400); }, 2600);
        }
    };

    // ---- 5. 确认弹窗(替代原生 confirm)----
    // 用法:AppConfirm.ask('确定删除该部门?', () => { location.href = url; });
    window.AppConfirm = {
        ask(text, onOk) {
            const html = `
                <div class="modal-backdrop-confirm">
                  <div class="modal-confirm">
                    <div class="modal-icon"><i class="bi bi-exclamation-triangle-fill"></i></div>
                    <h5 style="font-weight:700;margin-bottom:.4rem;">请确认</h5>
                    <p style="color:#64748b;margin-bottom:1.4rem;">${text}</p>
                    <button class="btn btn-light js-cancel" style="background:#f1f5f9;">取消</button>
                    <button class="btn btn-danger js-ok" style="margin-left:.5rem;">确定</button>
                  </div>
                </div>`;
            const $m = $(html).appendTo('body');
            $m.find('.js-cancel').on('click', () => $m.remove());
            $m.find('.js-ok').on('click', () => { $m.remove(); if (onOk) onOk(); });
            $m.on('click', function (e) { if (e.target === this) $m.remove(); });
        }
    };

    // ---- 6. 带确认的删除链接(data-confirm + data-href)----
    $(document).on('click', '[data-confirm]', function (e) {
        e.preventDefault();
        const url = $(this).data('href') || $(this).attr('href');
        const msg = $(this).data('confirm');
        AppConfirm.ask(msg, () => { window.location.href = url; });
    });

    // ---- 7. 表单提交按钮 loading ----
    $('form').on('submit', function () {
        const $btn = $(this).find('button[type=submit]');
        if ($btn.length && !$btn.data('loading')) {
            $btn.data('loading', true);
            $btn.data('html', $btn.html());
            $btn.html('<span class="spinner-border spinner-border-sm me-2"></span>处理中...').prop('disabled', true);
        }
    });

    // ---- 8. 移动端侧栏切换 ----
    $('[data-toggle=sidebar]').on('click', () => $('.sidebar').toggleClass('show'));
});
