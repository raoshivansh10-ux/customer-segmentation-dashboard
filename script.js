// ============================================
// Script: Interactive behaviors
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  const submitBtn = document.getElementById('submit-btn');

  // --- Ripple Effect on Button ---
  submitBtn.addEventListener('click', function (e) {
    // Create ripple element
    const ripple = document.createElement('span');
    ripple.classList.add('ripple');

    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;

    this.appendChild(ripple);

    // Remove ripple after animation
    ripple.addEventListener('animationend', () => {
      ripple.remove();
    });

    // Simulate submission after a short delay
    setTimeout(() => {
      submitBtn.classList.add('success');
      submitBtn.innerHTML = `
        <svg class="btn-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        Submitted!
      `;

      // Reset after 2.5 seconds
      setTimeout(() => {
        submitBtn.classList.remove('success');
        submitBtn.innerHTML = `
          <svg class="btn-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 2L11 13"></path>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
          Submit Work
        `;
      }, 2500);
    }, 400);
  });

  // --- Stagger animation for feature items ---
  const featureItems = document.querySelectorAll('.feature-item');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          entry.target.style.animation = `fadeSlideIn 0.5s ease both ${0.5 + index * 0.1}s`;
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  featureItems.forEach((item) => observer.observe(item));
});
