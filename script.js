/* ============================================
   坤雪生物科技 - 交互脚本
   功能：导航、滚动动画、数字计数、返回顶部
   ============================================ */

(function() {
    'use strict';

    // ============================================
    // DOM 元素引用
    // ============================================
    const header = document.getElementById('header');
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    const navClose = document.getElementById('nav-close');
    const navLinks = document.querySelectorAll('.nav-link');
    const backToTop = document.getElementById('back-to-top');
    const highlightNumbers = document.querySelectorAll('.highlight-number[data-target]');
    const timelineItems = document.querySelectorAll('.timeline-item');

    // ============================================
    // 移动端导航菜单
    // ============================================

    // 创建遮罩层
    const navOverlay = document.createElement('div');
    navOverlay.className = 'nav-overlay';
    document.body.appendChild(navOverlay);

    // 打开菜单
    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.add('active');
            navOverlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    // 关闭菜单
    function closeNavMenu() {
        navMenu.classList.remove('active');
        navOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (navClose) {
        navClose.addEventListener('click', closeNavMenu);
    }

    if (navOverlay) {
        navOverlay.addEventListener('click', closeNavMenu);
    }

    // 点击导航链接时关闭菜单（移动端）
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 968) {
                closeNavMenu();
            }
        });
    });

    // ============================================
    // 导航栏滚动效果
    // ============================================

    let lastScrollY = window.scrollY;

    function handleScroll() {
        const currentScrollY = window.scrollY;

        // 头部阴影
        if (currentScrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }

        // 返回顶部按钮显示/隐藏
        if (currentScrollY > 400) {
            backToTop.classList.add('visible');
        } else {
            backToTop.classList.remove('visible');
        }

        // 更新导航链接激活状态
        updateActiveNavLink(currentScrollY);

        lastScrollY = currentScrollY;
    }

    window.addEventListener('scroll', throttle(handleScroll, 16));

    // ============================================
    // 导航链接激活状态
    // ============================================

    function updateActiveNavLink(scrollY) {
        const sections = document.querySelectorAll('section[id]');

        sections.forEach(section => {
            const sectionHeight = section.offsetHeight;
            const sectionTop = section.offsetTop - 100;
            const sectionId = section.getAttribute('id');

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + sectionId) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    // ============================================
    // 返回顶部
    // ============================================

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // ============================================
    // 数字计数动画
    // ============================================

    function animateNumbers() {
        highlightNumbers.forEach(number => {
            const target = parseInt(number.getAttribute('data-target'));
            const duration = 2000; // 2秒
            const startTime = performance.now();

            function updateNumber(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // 缓动函数 - easeOutQuart
                const easeProgress = 1 - Math.pow(1 - progress, 4);
                const current = Math.round(easeProgress * target);

                number.textContent = current;

                if (progress < 1) {
                    requestAnimationFrame(updateNumber);
                }
            }

            requestAnimationFrame(updateNumber);
        });
    }

    // ============================================
    // 时间线动画
    // ============================================

    function animateTimeline() {
        timelineItems.forEach((item, index) => {
            setTimeout(() => {
                item.classList.add('visible');
            }, index * 150);
        });
    }

    // ============================================
    // Intersection Observer - 滚动触发动画
    // ============================================

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.2
    };

    let numbersAnimated = false;
    let timelineAnimated = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;

                if (id === 'roadmap' && !timelineAnimated) {
                    animateTimeline();
                    timelineAnimated = true;
                }

                if (id === 'highlights' && !numbersAnimated) {
                    animateNumbers();
                    numbersAnimated = true;
                }
            }
        });
    }, observerOptions);

    // 观察元素
    document.querySelectorAll('#roadmap, #highlights').forEach(el => {
        if (el) observer.observe(el);
    });

    // ============================================
    // 工具函数 - 节流
    // ============================================

    function throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // ============================================
    // 初始化
    // ============================================

    // 页面加载完成后执行
    document.addEventListener('DOMContentLoaded', () => {
        handleScroll();

        // 如果亮点区域在视口中，立即触发动画
        const highlightsSection = document.getElementById('highlights');
        if (highlightsSection) {
            const rect = highlightsSection.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                setTimeout(animateNumbers, 500);
                numbersAnimated = true;
            }
        }

        // 如果时间线区域在视口中，立即触发动画
        const roadmapSection = document.getElementById('roadmap');
        if (roadmapSection) {
            const rect = roadmapSection.getBoundingClientRect();
            if (rect.top < window.innerHeight) {
                setTimeout(animateTimeline, 300);
                timelineAnimated = true;
            }
        }
    });

    // ============================================
    // 平滑滚动增强（针对 Safari）
    // ============================================

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;

            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                const offsetTop = target.offsetTop - 72; // 减去导航栏高度
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

})();
