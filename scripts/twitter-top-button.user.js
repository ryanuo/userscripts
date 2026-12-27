// ==UserScript==
// @name X / Twitter - Back to Top
// @namespace twitter-top-button
// @version 2.2.0
// @description X 时间线顶部居中黑色悬浮回顶按钮
// @author ryanuo
// @match https://twitter.com/*
// @match https://x.com/*
// @grant none
// @run-at document-idle
// @license Apache-2.0
// @updateURL https://raw.githubusercontent.com/ryanuo/userscripts/main/scripts/twitter-top-button.user.js
// @downloadURL https://raw.githubusercontent.com/ryanuo/userscripts/main/scripts/twitter-top-button.user.js
// ==/UserScript==

(() => {
  'use strict'
  const CONFIG = {
    buttonId: 'tm-back-to-top-btn-ryanuo',
    threshold: 350,
    top: 90,
  }
  if (!document.getElementById(CONFIG.buttonId)) {
    const getPrimaryColumn2 = function () {
      return document.querySelector(
        '[data-testid="primaryColumn"]',
      ) || document.querySelector('main[role="main"]')
    }; const updatePosition2 = function () {
      const column = getPrimaryColumn2()
      if (!column)
        return
      const rect = column.getBoundingClientRect()
      if (rect.width > 0)
        button.style.left = `${rect.left + rect.width / 2}px`
    }; const getScrollPosition2 = function () {
      const column = getPrimaryColumn2()
      let position = Math.max(
        window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        document.body.scrollTop || 0,
      )
      let element = column
      while (element && element !== document.body) {
        if (element.scrollHeight > element.clientHeight + 1) {
          const overflow = getComputedStyle(element).overflowY
          if (overflow === 'auto' || overflow === 'scroll')
            position = Math.max(position, element.scrollTop)
        }
        element = element.parentElement
      }
      return position
    }; const updateVisibility2 = function () {
      button.classList.toggle('visible', getScrollPosition2() > CONFIG.threshold)
    }; const onScroll2 = function () {
      if (ticking)
        return
      ticking = true
      requestAnimationFrame(() => {
        updateVisibility2()
        updatePosition2()
        ticking = false
      })
    }; const scrollToTop2 = function () {
      const column = getPrimaryColumn2()
      window.scrollTo({ top: 0, behavior: 'smooth' })
      document.documentElement.scrollTo({ top: 0, behavior: 'smooth' })
      let element = column
      while (element && element !== document.body) {
        if (element.scrollHeight > element.clientHeight + 1) {
          const overflow = getComputedStyle(element).overflowY
          if (overflow === 'auto' || overflow === 'scroll')
            element.scrollTo({ top: 0, behavior: 'smooth' })
        }
        element = element.parentElement
      }
    }; const isTyping2 = function () {
      const active = document.activeElement
      if (!(active instanceof HTMLElement))
        return false
      return active.matches('input, textarea, select') || active.isContentEditable || !!active.closest('[contenteditable="true"]')
    }
    const style = document.createElement('style')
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
  `
    document.head.appendChild(style)
    const button = document.createElement('button')
    button.id = CONFIG.buttonId
    button.type = 'button'
    button.setAttribute('aria-label', '回到顶部')
    button.title = '回到顶部 (T / Home)'
    button.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 19V5"></path>
      <path d="m5 12 7-7 7 7"></path>
    </svg>
    <span>回到顶部</span>
  `
    document.body.appendChild(button)
    let ticking = false
    button.addEventListener('click', scrollToTop2)
    document.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || event.repeat)
        return
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
        return
      if (isTyping2())
        return
      if (event.key !== 't' && event.key !== 'T' && event.key !== 'Home')
        return
      if (getScrollPosition2() <= 0)
        return
      event.preventDefault()
      scrollToTop2()
    })
    window.addEventListener('scroll', onScroll2, { passive: true })
    document.addEventListener('scroll', onScroll2, { passive: true, capture: true })
    window.addEventListener('resize', onScroll2, { passive: true })
    const observer = new MutationObserver(() => {
      updatePosition2()
      updateVisibility2()
    })
    observer.observe(document.body, { childList: true, subtree: true })
    updatePosition2()
    updateVisibility2()
  }
})()
