/* ============================================================
   main.js — Loader Galaxy, Navbar, Cursor
============================================================ */
(function () {
  'use strict';

  /* ============================================================
     LOADER — simple hide after page load
  ============================================================ */
  window.addEventListener('load', function() {
    setTimeout(function() {
      const loader = document.getElementById('loader');
      if (loader) {
        loader.style.opacity = '0';
        setTimeout(function() {
          loader.classList.add('hidden');
          if (typeof initPageAnimations === 'function') initPageAnimations();
        }, 700);
      }
    }, 1900);
  });

  /* ============================================================
     CUSTOM CURSOR
  ============================================================ */
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (dot && ring) {
    let mx=0,my=0,rx=0,ry=0;
    document.addEventListener('mousemove',e=>{
      mx=e.clientX;my=e.clientY;
      dot.style.left=mx+'px';dot.style.top=my+'px';
    });
    (function animCursor(){
      rx+=(mx-rx)*.12;ry+=(my-ry)*.12;
      ring.style.left=rx+'px';ring.style.top=ry+'px';
      requestAnimationFrame(animCursor);
    })();
    document.querySelectorAll('a,button,.project-card,.feature-card,.currently-card,.skill-pill,.avatar-photo-wrap').forEach(el=>{
      el.addEventListener('mouseenter',()=>{dot.classList.add('hover');ring.classList.add('hover');});
      el.addEventListener('mouseleave',()=>{dot.classList.remove('hover');ring.classList.remove('hover');});
    });
  }

  /* ============================================================
     NAVBAR — two-step scroll morph
  ============================================================ */
  const navbar = document.getElementById('navbar');
  if (navbar) {
    const onScroll = () => {
      const y = window.scrollY;
      navbar.classList.toggle('visible', y > 10);
      navbar.classList.toggle('scrolled', y > 80);
    };
    window.addEventListener('scroll', onScroll, { passive:true });
    onScroll();
  }

  /* ---- Hamburger ---- */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', ()=>navLinks.classList.toggle('open'));
    navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>navLinks.classList.remove('open')));
  }

  /* ---- Active link ---- */
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a=>{
    if(a.getAttribute('href')===current||(current===''&&a.getAttribute('href')==='index.html'))
      a.classList.add('active');
  });

})();
