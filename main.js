        let currentSlideIndex = 0;
        let isAutoPlaying = true;
        let autoPlayInterval;
        const totalSlides = 3;
        const autoPlayDuration = 5000; 

        function initGallery() {
            updateSlideCounter();
            updateDots();
            startAutoPlay();
        }

        function startAutoPlay() {
            if (autoPlayInterval) clearInterval(autoPlayInterval);
            autoPlayInterval = setInterval(() => {
                if (isAutoPlaying) {
                    nextSlide();
                }
            }, autoPlayDuration);
            updateProgressBar();
        }

        function toggleAutoPlay() {
            isAutoPlaying = !isAutoPlaying;
            const playPauseBtn = document.querySelector('.play-pause-btn');
            playPauseBtn.textContent = isAutoPlaying ? '⏸️' : '▶️';
            
            if (isAutoPlaying) {
                startAutoPlay();
            } else {
                clearInterval(autoPlayInterval);
                document.querySelector('.gallery-progress').style.width = '0%';
            }
        }

        function updateProgressBar() {
            const progressBar = document.querySelector('.gallery-progress');
            progressBar.style.width = '0%';
            
            if (isAutoPlaying) {
                progressBar.style.transition = `width ${autoPlayDuration}ms linear`;
                setTimeout(() => {
                    progressBar.style.width = '100%';
                }, 100);
            }
        }

        function nextSlide() {
            currentSlideIndex = (currentSlideIndex + 1) % totalSlides;
            updateGallery();
        }

        function previousSlide() {
            currentSlideIndex = (currentSlideIndex - 1 + totalSlides) % totalSlides;
            updateGallery();
        }

        function currentSlide(index) {
            currentSlideIndex = index - 1;
            updateGallery();
            if (isAutoPlaying) {
                startAutoPlay();
            }
        }

        function updateGallery() {
            const wrapper = document.getElementById('gallery-wrapper');
            wrapper.style.transform = `translateX(-${currentSlideIndex * 100}%)`;
            updateSlideCounter();
            updateDots();
            updateProgressBar();
        }

        function updateSlideCounter() {
            document.getElementById('current-slide').textContent = currentSlideIndex + 1;
            document.getElementById('total-slides').textContent = totalSlides;
        }

        function updateDots() {
            const dots = document.querySelectorAll('.gallery-dot');
            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentSlideIndex);
            });
        }

        let startX = 0;
        let endX = 0;

        function handleTouchStart(event) {
            startX = event.touches[0].clientX;
        }

        function handleTouchEnd(event) {
            endX = event.changedTouches[0].clientX;
            handleSwipe();
        }

        function handleSwipe() {
            const threshold = 50;
            const diff = startX - endX;

            if (Math.abs(diff) > threshold) {
                if (diff > 0) {
                    nextSlide();
                } else {
                    previousSlide();
                }
                if (isAutoPlaying) {
                    startAutoPlay();
                }
            }
        }

        document.querySelector('.gallery-container').addEventListener('touchstart', handleTouchStart, { passive: true });
        document.querySelector('.gallery-container').addEventListener('touchend', handleTouchEnd, { passive: true });

        document.querySelector('.gallery-container').addEventListener('mouseenter', () => {
            if (isAutoPlaying) {
                clearInterval(autoPlayInterval);
                document.querySelector('.gallery-progress').style.animationPlayState = 'paused';
            }
        });

        document.querySelector('.gallery-container').addEventListener('mouseleave', () => {
            if (isAutoPlaying) {
                startAutoPlay();
            }
        });

        window.addEventListener('scroll', () => {
            const scrollProgress = document.querySelector('.scroll-progress');
            const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
            const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const progress = (scrollTop / scrollHeight) * 100;
            scrollProgress.style.width = progress + '%';
        });

        window.addEventListener('scroll', () => {
            const navbar = document.getElementById('navbar');
            if (window.scrollY > 100) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });

        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        document.querySelectorAll('.fade-in').forEach(el => {
            observer.observe(el);
        });

        function calculateEMI() {
            const loanAmount = parseFloat(document.getElementById('loanAmount').value);
            const interestRate = parseFloat(document.getElementById('interestRate').value);
            const loanTenure = parseFloat(document.getElementById('loanTenure').value);
            const resultDiv = document.getElementById('result');

            if (!loanAmount || !interestRate || !loanTenure) {
                alert('Please fill in all fields');
                return;
            }

            const monthlyRate = interestRate / (12 * 100);
            const numberOfPayments = loanTenure * 12;

            const emi = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
                       (Math.pow(1 + monthlyRate, numberOfPayments) - 1);

            const totalAmount = emi * numberOfPayments;
            const totalInterest = totalAmount - loanAmount;

            resultDiv.innerHTML = `
                <div style="display: grid; gap: 1rem; text-align: left;">
                    <div><strong>Monthly EMI:</strong> ₹${emi.toLocaleString('en-IN', {maximumFractionDigits: 0})}</div>
                    <div><strong>Total Interest:</strong> ₹${totalInterest.toLocaleString('en-IN', {maximumFractionDigits: 0})}</div>
                    <div><strong>Total Amount:</strong> ₹${totalAmount.toLocaleString('en-IN', {maximumFractionDigits: 0})}</div>
                </div>
            `;
            resultDiv.style.display = 'block';
            
            resultDiv.style.opacity = '0';
            resultDiv.style.transform = 'translateY(20px)';
            setTimeout(() => {
                resultDiv.style.transition = 'all 0.5s ease';
                resultDiv.style.opacity = '1';
                resultDiv.style.transform = 'translateY(0)';
            }, 100);
        }

        function submitForm(event) {
            event.preventDefault();
            const form = event.target;
            const formData = new FormData(form);
            
            const submitBtn = form.querySelector('.submit-btn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            setTimeout(() => {
                alert('Thank you for your message! We will get back to you soon.');
                form.reset();
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }, 2000);
        }

        document.querySelectorAll('.property-card').forEach((card, index) => {
            card.style.animationDelay = `${index * 0.2}s`;
            card.classList.add('float-animation');
        });

        const style = document.createElement('style');
        style.textContent = `
            @keyframes floatCard {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-10px); }
            }
            
            .float-animation {
                animation: floatCard 6s ease-in-out infinite;
            }
            
            .feature-card:nth-child(odd) {
                animation: floatCard 8s ease-in-out infinite;
            }
            
            .feature-card:nth-child(even) {
                animation: floatCard 8s ease-in-out infinite reverse;
            }
        `;
        document.head.appendChild(style);

        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const hero = document.querySelector('.hero');
            const bgAnimation = document.querySelector('.bg-animation');
            
            if (hero && scrolled < window.innerHeight) {
                hero.style.transform = `translateY(${scrolled * 0.5}px)`;
                bgAnimation.style.transform = `translateY(${scrolled * 0.3}px)`;
            }
        });

        function typeWriter(element, text, speed = 100) {
            let i = 0;
            element.innerHTML = '';
            
            function type() {
                if (i < text.length) {
                    element.innerHTML += text.charAt(i);
                    i++;
                    setTimeout(type, speed);
                }
            }
            type();
        }

        window.addEventListener('load', () => {
            const heroTitle = document.querySelector('.hero h1');
            const originalText = heroTitle.textContent;
            setTimeout(() => {
                typeWriter(heroTitle, originalText, 150);
            }, 1000);
            
            initGallery();
        });

        document.addEventListener('mousemove', (e) => {
            const cursor = document.querySelector('.cursor');
            if (!cursor) {
                const cursorElement = document.createElement('div');
                cursorElement.className = 'cursor';
                cursorElement.style.cssText = `
                    position: fixed;
                    width: 20px;
                    height: 20px;
                    background: rgba(255, 107, 53, 0.8);
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 9999;
                    mix-blend-mode: difference;
                    transition: transform 0.1s ease;
                `;
                document.body.appendChild(cursorElement);
            }
            
            const cursorEl = document.querySelector('.cursor');
            cursorEl.style.left = e.clientX - 10 + 'px';
            cursorEl.style.top = e.clientY - 10 + 'px';
        });

        document.querySelectorAll('button, .cta-button, .property-card, .feature-card').forEach(el => {
            el.addEventListener('mouseenter', () => {
                const cursor = document.querySelector('.cursor');
                if (cursor) {
                    cursor.style.transform = 'scale(2)';
                    cursor.style.backgroundColor = 'rgba(255, 107, 53, 0.6)';
                }
            });
            
            el.addEventListener('mouseleave', () => {
                const cursor = document.querySelector('.cursor');
                if (cursor) {
                    cursor.style.transform = 'scale(1)';
                    cursor.style.backgroundColor = 'rgba(255, 107, 53, 0.8)';
                }
            });
        });

        window.addEventListener('load', () => {
            const loader = document.createElement('div');
            loader.className = 'page-loader';
            loader.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: linear-gradient(45deg, #1a237e, #3949ab);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                transition: opacity 0.5s ease;
            `;
            loader.innerHTML = `
                <div style="text-align: center; color: white;">
                    <div style="width: 50px; height: 50px; border: 3px solid rgba(255,255,255,0.3); border-top: 3px solid white; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 1rem;"></div>
                    <h2>Loading SVF Homes...</h2>
                </div>
            `;
            
            const spinStyle = document.createElement('style');
            spinStyle.textContent = `
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `;
            document.head.appendChild(spinStyle);
            
            document.body.prepend(loader);
            
            setTimeout(() => {
                loader.style.opacity = '0';
                setTimeout(() => {
                    loader.remove();
                }, 500);
            }, 2000);
        });

        document.querySelectorAll('.feature-card, .property-card').forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = (y - centerY) / 10;
                const rotateY = (centerX - x) / 10;
                
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
            });
            
            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
            });
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                previousSlide();
            } else if (e.key === 'ArrowRight') {
                nextSlide();
            } else if (e.key === ' ') {
                e.preventDefault();
                toggleAutoPlay();
            }
        });

        document.addEventListener('DOMContentLoaded', () => {
            initGallery();
        });