// app.js: theme toggle + simple staggered reveal
(function(){
  function setTheme(theme){
    if(theme === 'light') document.documentElement.setAttribute('data-theme','light');
    else document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', theme);
    // adjust toggle icon and aria
    const btn = document.getElementById('themeToggle');
    if(btn) {
      btn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
      btn.title = theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme';
      btn.innerHTML = theme === 'light' ? iconMoon + '<span class="sr-only">Dark</span>' : iconSun + '<span class="sr-only">Light</span>';
    }
  }

  function toggleTheme(){
    const cur = localStorage.getItem('theme') || 'dark';
    setTheme(cur === 'light' ? 'dark' : 'light');
  }

  // apply saved theme
  const saved = localStorage.getItem('theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  setTheme(saved);

  // add click handler
  document.addEventListener('DOMContentLoaded', ()=>{
    const btn = document.getElementById('themeToggle');
    if(btn) btn.addEventListener('click', toggleTheme);

    // simple staggered reveal for elements with .fade-in
    const items = document.querySelectorAll('.card, .fade-in');
    items.forEach((el,i)=>{
      el.style.opacity = 0;
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity 420ms ease, transform 420ms ease';
      setTimeout(()=>{ el.style.opacity = 1; el.style.transform = 'translateY(0)'; }, 80 + i*80);
    });
  });
})();

/* SVG icons */
const iconSun = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 4V2M12 22v-2M4.93 4.93L3.51 3.51M20.49 20.49l-1.42-1.42M2 12H4M20 12h2M4.93 19.07l-1.42 1.42M20.49 3.51l-1.42 1.42M12 8a4 4 0 100 8 4 4 0 000-8z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const iconMoon = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// small helper for screen-reader-only text
const style = document.createElement('style');
style.textContent = '.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0;}';
document.head.appendChild(style);
