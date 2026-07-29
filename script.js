// EmailJS setup
(function(){
  emailjs.init({ publicKey: "337uGdYbYKgG29sIn" });
})();

const contactForm = document.getElementById('contactForm');
const sendBtn = document.getElementById('sendBtn');
const formStatus = document.getElementById('formStatus');

contactForm.addEventListener('submit', function(e){
  e.preventDefault();
  sendBtn.disabled = true;
  sendBtn.textContent = "Sending...";
  formStatus.textContent = "";
  formStatus.className = "form-status";

  emailjs.sendForm('service_3lhc4n1', 'template_3g9kkel', contactForm)
    .then(function(){
      formStatus.textContent = "Message sent — thanks for reaching out! I'll get back to you soon.";
      formStatus.className = "form-status ok";
      contactForm.reset();
    })
    .catch(function(error){
      formStatus.textContent = "Something went wrong. Please try again or email me directly.";
      formStatus.className = "form-status err";
      console.error("EmailJS error:", error);
    })
    .finally(function(){
      sendBtn.disabled = false;
      sendBtn.textContent = "Send Message";
    });
});

// Mobile nav toggle
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');
burger.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Typewriter effect for role line
const roles = [
  "Computer Science Student",
  "Web Developer",
  "Database Enthusiast"
];
const typedEl = document.getElementById('typedRole');
let roleIndex = 0, charIndex = 0, deleting = false;

function typeLoop(){
  const current = roles[roleIndex];
  if(!deleting){
    charIndex++;
    typedEl.innerHTML = current.slice(0, charIndex) + '<span class="cursor">&nbsp;</span>';
    if(charIndex === current.length){
      deleting = true;
      setTimeout(typeLoop, 1400);
      return;
    }
  } else {
    charIndex--;
    typedEl.innerHTML = current.slice(0, charIndex) + '<span class="cursor">&nbsp;</span>';
    if(charIndex === 0){
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
    }
  }
  setTimeout(typeLoop, deleting ? 40 : 75);
}
typeLoop();

// Scroll reveal
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add('show');
      io.unobserve(entry.target);
    }
  });
}, {threshold: 0.15});
revealEls.forEach(el => io.observe(el));

// Active nav link on scroll
const sections = document.querySelectorAll('main section, main > .hero');
const navA = document.querySelectorAll('.nav-links a');
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      navA.forEach(a => a.classList.remove('active'));
      const link = document.querySelector('.nav-links a[href="#' + entry.target.id + '"]');
      if(link) link.classList.add('active');
    }
  });
}, {threshold: 0.4});
document.querySelectorAll('section[id]').forEach(s => navObserver.observe(s));
const muNotesBtn = document.querySelector(".mu-notes-btn");

if (muNotesBtn) {

    muNotesBtn.addEventListener("click", () => {

        muNotesBtn.style.transform = "scale(.95)";

        setTimeout(() => {
            muNotesBtn.style.transform = "";
        },150);

    });

}
