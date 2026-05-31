const projectName = "Smart Hostel Room System";
const display = document.getElementById("projectName");
let index = 0;

function typeWriter() {
  if (index < projectName.length) {
    display.innerHTML += projectName.charAt(index);
    index++;
    setTimeout(typeWriter, 100); // typing speed
  } else {
    display.innerHTML = display.innerHTML; // stop typing
  }
}

window.onload = typeWriter;

const canvas = document.getElementById('bgParticles');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const particlesArray = [];
const particleCount = 80;

// Particle class
class Particle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 3 + 1;
    this.speedX = (Math.random() - 0.5) * 1.5;
    this.speedY = (Math.random() - 0.5) * 1.5;
    this.color = 'rgba(168, 85, 247, 0.7)'; // neon purple
  }
  
  update() {
    this.x += this.speedX;
    this.y += this.speedY;

    // Wrap around screen edges
    if (this.x > canvas.width) this.x = 0;
    if (this.x < 0) this.x = canvas.width;
    if (this.y > canvas.height) this.y = 0;
    if (this.y < 0) this.y = canvas.height;
  }
  
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
  }
}

// Initialize particles
for (let i = 0; i < particleCount; i++) {
  particlesArray.push(new Particle());
}

// Animate
function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particlesArray.forEach(p => {
    p.update();
    p.draw();
  });
  requestAnimationFrame(animate);
}

animate();

// Resize canvas dynamically
window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});
// Redirect to login page when button is clicked
document.getElementById("enterBtn").addEventListener("click", () => {
    window.location.href = "login.html";
});
