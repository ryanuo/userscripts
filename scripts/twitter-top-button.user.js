// ==UserScript==
// @name         X / Twitter - Back to Top
// @namespace    twitter-top-button
// @version      2.2.0
// @description  X 时间线顶部居中黑色悬浮回顶按钮
// @author       ryanuo
// @match        https://twitter.com/*
// @match        https://x.com/*
// @grant        none
// @run-at       document-idle
// @license      Apache-2.0
// ==/UserScript==

(() => {
    'use strict';

    const CONFIG = {
        buttonId: 'tm-back-to-top-btn-ryanuo',
        threshold: 350,
        top: 90,
    };

    // 防止重复初始化
    if (document.getElementById(CONFIG.buttonId)) return;

    // ==============================
    // 1. CSS 样式
    // ==============================

    const style = document.createElement('style');

    style.textContent = `
        #${CONFIG.buttonId} {
            position: fixed;
            top: ${CONFIG.top}px;
            left: 50%;
            z-index: 999999;

            display: flex;
            align-items: center;
            justify-content: center;
            gap: 7px;

            height: 36px;
            padding: 0 17px;

            border: 1px solid rgba(255,255,255,.12);
            border-radius: 20px;

            background: rgba(15, 20, 25, .94);
            color: #E7E9EA;

            font-size: 13px;
            font-weight: 600;
            font-family: inherit;
            white-space: nowrap;

            box-shadow: 0 4px 16px rgba(0,0,0,.28);

            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);

            cursor: pointer;
            user-select: none;
            outline: none;

            opacity: 0;
            visibility: hidden;
            pointer-events: none;

            transform: translate(-50%, -8px);

            transition:
                opacity .2s ease,
                transform .2s ease,
                background .2s ease,
                visibility .2s ease;
        }

        #${CONFIG.buttonId}.visible {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;
            transform: translate(-50%, 0);
        }

        #${CONFIG.buttonId}:hover {
            background: #272C30;
            border-color: rgba(255,255,255,.24);
            color: #FFFFFF;
            box-shadow: 0 5px 18px rgba(0,0,0,.4);
        }

        #${CONFIG.buttonId}:active {
            transform: translate(-50%, 0) scale(.96);
        }

        #${CONFIG.buttonId} svg {
            width: 16px;
            height: 16px;
            flex-shrink: 0;
            stroke: currentColor;
            stroke-width: 2.2;
            fill: none;
            stroke-linecap: round;
            stroke-linejoin: round;
        }

        #${CONFIG.buttonId}:focus-visible {
            outline: 2px solid #71767B;
            outline-offset: 3px;
        }

        @media (max-width: 600px) {
            #${CONFIG.buttonId} {
                height: 34px;
                padding: 0 14px;
                font-size: 12px;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            #${CONFIG.buttonId} {
                transition: none;
            }
        }
    `;

    document.head.appendChild(style);

    // ==============================
    // 2. 创建按钮
    // ==============================

    const button = document.createElement('button');

    button.id = CONFIG.buttonId;
    button.type = 'button';

    button.setAttribute('aria-label', '回到顶部');
    button.title = '回到顶部 (T / Home)';

    button.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 19V5"></path>
            <path d="m5 12 7-7 7 7"></path>
        </svg>
        <span>回到顶部</span>
    `;

    document.body.appendChild(button);

    // ==============================
    // 3. 获取 X 主信息流
    // ==============================

    function getPrimaryColumn() {
        return document.querySelector(
            '[data-testid="primaryColumn"]'
        ) || document.querySelector('main[role="main"]');
    }

    // 按照中间信息流水平居中
    function updatePosition() {
        const column = getPrimaryColumn();

        if (!column) return;

        const rect = column.getBoundingClientRect();

        if (rect.width > 0) {
            button.style.left =
                `${rect.left + rect.width / 2}px`;
        }
    }

    // ==============================
    // 4. 获取滚动位置
    // ==============================

    function getScrollPosition() {
        const column = getPrimaryColumn();

        let position = Math.max(
            window.scrollY || 0,
            document.documentElement.scrollTop || 0,
            document.body.scrollTop || 0
        );

        let element = column;

        while (element && element !== document.body) {
            if (element.scrollHeight > element.clientHeight + 1) {
                const overflow = getComputedStyle(element).overflowY;

                if (overflow === 'auto' || overflow === 'scroll') {
                    position = Math.max(position, element.scrollTop);
                }
            }

            element = element.parentElement;
        }

        return position;
    }

    // ==============================
    // 5. 更新按钮显示状态
    // ==============================

    function updateVisibility() {
        const visible =
            getScrollPosition() > CONFIG.threshold;

        button.classList.toggle('visible', visible);
    }

    let ticking = false;

    function onScroll() {
        if (ticking) return;

        ticking = true;

        requestAnimationFrame(() => {
            updateVisibility();
            updatePosition();
            ticking = false;
        });
    }

    // ==============================
    // 6. 回到顶部
    // ==============================

    function scrollToTop() {
        const column = getPrimaryColumn();

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

        document.documentElement.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

        // 兼容内部滚动容器
        let element = column;

        while (element && element !== document.body) {
            if (element.scrollHeight > element.clientHeight + 1) {
                const overflow = getComputedStyle(element).overflowY;

                if (overflow === 'auto' || overflow === 'scroll') {
                    element.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                    });
                }
            }

            element = element.parentElement;
        }
    }

    button.addEventListener('click', scrollToTop);

    // ==============================
    // 7. 快捷键
    // ==============================

    function isTyping() {
        const active = document.activeElement;

        if (!active) return false;

        return (
            active.matches('input, textarea, select') ||
            active.isContentEditable ||
            !!active.closest('[contenteditable="true"]')
        );
    }

    document.addEventListener('keydown', (event) => {
        if (event.defaultPrevented || event.repeat) return;

        if (
            event.ctrlKey ||
            event.metaKey ||
            event.altKey ||
            event.shiftKey
        ) return;

        if (isTyping()) return;

        if (
            event.key === 't' ||
            event.key === 'T' ||
            event.key === 'Home'
        ) {
            if (getScrollPosition() <= 0) return;

            event.preventDefault();
            scrollToTop();
        }
    });

    // ==============================
    // 8. 页面滚动监听
    // ==============================

    window.addEventListener('scroll', onScroll, {
        passive: true
    });

    document.addEventListener('scroll', onScroll, {
        passive: true,
        capture: true
    });

    window.addEventListener('resize', onScroll, {
        passive: true
    });

    // ==============================
    // 9. 监听 X SPA 页面变化
    // ==============================

    const observer = new MutationObserver(() => {
        updatePosition();
        updateVisibility();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    // ==============================
    // 10. 初始化
    // ==============================

    updatePosition();
    updateVisibility();

})();
