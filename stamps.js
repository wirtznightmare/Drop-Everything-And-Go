/* Passport stamps: each one thumps onto the page the first time it scrolls into view.

   To stamp a new post, link stamps.css and this file in the head, then put this straight after the cover <figure>:
     <div class="stamp-spot"><img class="stamp" src="images/stamps/austria.svg?v=2" alt="" width="240" height="240"></div>
   On places.html, put the <img class="stamp"> first inside the country's "pl-top pl-top--stamp".
   With reduced motion switched on, stamps are simply there from the start. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  function land(stamp) {
    stamp.classList.add('stamp-land');
    stamp.classList.remove('stamp-wait');
    var spot = stamp.closest('.stamp-spot');
    if (spot) spot.previousElementSibling.classList.add('stamp-jolt');
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var go = function () { setTimeout(land, 350, e.target); };
      if (e.target.complete) go();
      else ['load', 'error'].forEach(function (type) { e.target.addEventListener(type, go, { once: true }); });
    });
  }, { threshold: 0.7 });

  document.querySelectorAll('.stamp').forEach(function (stamp) {
    stamp.classList.add('stamp-wait');
    io.observe(stamp);
  });
})();
