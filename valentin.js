const yesBtn = document.getElementById('yes-btn');
const noBtn = document.getElementById('no-btn');
const msg = document.getElementById('message');
const title = document.querySelector('.title');
const subtitle = document.querySelector('.subtitle');
const container = document.querySelector('.container');
const floatingHearts = document.querySelector('.floating-hearts');

let currentState = 'start';
let animationQueue = []; // SOROSÍTOTT animációk
let isProcessingAnimation = false;

/* TELJES háttérszívek MÉGIS (22 db optimalizálva) */
for (let i = 0; i < 22; i++) {
  const h = document.createElement('div');
  h.classList.add('bg-heart');
  h.style.left = Math.random() * 100 + 'vw';
  h.style.bottom = (Math.random() * -40 - 10) + 'vh';
  h.style.animationDuration = (7 + Math.random() * 5) + 's';
  h.style.animationDelay = Math.random() * 5 + 's';
  h.style.willChange = 'transform'; // GPU gyorsítás
  floatingHearts.appendChild(h);
}

/* Nem gomb – GPU gyorsítással */
noBtn.addEventListener('mouseenter', () => {
  requestAnimationFrame(() => { // frame sync
    const containerRect = container.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();
    const padding = 20;
    const maxX = containerRect.width - btnRect.width - padding;
    const maxY = containerRect.height - btnRect.height - padding;
    const randomX = padding + Math.random() * maxX;
    const randomY = padding + Math.random() * maxY;
    
    noBtn.style.transform = `translate(${randomX}px, ${randomY}px)`; // transform = gyors
    noBtn.style.transition = 'transform 0.1s ease-out';
    noBtn.style.willChange = 'transform';
  });
});

noBtn.addEventListener('touchstart', (e) => {
  e.preventDefault();
  noBtn.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
}, { passive: false });

function spawnClickHeart(x, y) {
  requestAnimationFrame(() => {
    const heart = document.createElement('div');
    heart.classList.add('click-heart');
    heart.style.left = x + 'px';
    heart.style.top = y + 'px';
    heart.style.willChange = 'transform, opacity';
    document.body.appendChild(heart);
    heart.addEventListener('animationend', () => heart.remove());
  });
}

function heartConfettiBurst(centerX, centerY) {
  animationQueue.push(() => {
    for (let i = 0; i < 40; i++) { // TELJES 40 db!
      requestAnimationFrame(() => {
        const h = document.createElement('div');
        h.classList.add('confetti-heart');
        const angle = Math.random() * Math.PI * 2;
        const distance = 40 + Math.random() * 80;
        const offsetX = Math.cos(angle) * distance;
        h.style.left = centerX + 'px';
        h.style.top = (centerY - 40) + 'px';
        h.style.setProperty('--x-offset', offsetX.toFixed(0));
        h.style.willChange = 'transform';
        document.body.appendChild(h);
        h.addEventListener('animationend', () => h.remove());
      });
    }
  });
  processAnimationQueue();
}

function processAnimationQueue() {
  if (isProcessingAnimation || animationQueue.length === 0) return;
  isProcessingAnimation = true;
  const task = animationQueue.shift();
  task();
  setTimeout(() => { isProcessingAnimation = false; processAnimationQueue(); }, 16); // 60fps
}

/* VISSZAÁLLÍTÁS */
function resetToStart() {
  currentState = 'start';
  msg.textContent = '';
  
  title.textContent = 'Leszel a valentinom? ❤️';
  title.style.fontFamily = "'Great Vibes', cursive";
  title.style.display = 'block';
  subtitle.style.display = 'block';
  
  yesBtn.disabled = false;
  yesBtn.textContent = 'Igen';
  yesBtn.className = 'btn yes';
  yesBtn.style.display = 'inline-block';
  yesBtn.style.transform = '';
  
  noBtn.style.cssText = '';
  noBtn.style.display = 'inline-block';
  noBtn.disabled = false;
  noBtn.textContent = 'Nem';
  noBtn.style.transform = '';
  
  requestAnimationFrame(() => {
    container.style.animation = 'none';
    container.offsetHeight;
    container.style.animation = 'cardIn 0.7s cubic-bezier(.21,.89,.43,1.35) forwards, cardFloat 6s ease-in-out 1s infinite';
  });
}

function handleYesClick(e) {
  if (currentState === 'start') {
    currentState = 'celebration';
    
    title.textContent = 'Tudtam, hogy igent mondasz! 💘😝';
    subtitle.style.display = 'none';
    msg.textContent = '';
    
    const rect = container.getBoundingClientRect();
    heartConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
    
    container.animate([{transform:'scale(1)'}, {transform:'scale(1.08)'}, {transform:'scale(1)'}], 
      {duration:400, easing:'ease-out'});
    spawnClickHeart(e.clientX, e.clientY);
    
    yesBtn.style.display = 'none';
    noBtn.style.display = 'none';
    
    setTimeout(() => {
      currentState = 'restartOffer';
      title.textContent = 'Szeretnéd még egyszer megnézni az elejét?';
      title.style.fontFamily = "'Poppins', sans-serif";
      title.style.display = 'block';
      msg.textContent = '';
      
      yesBtn.style.display = 'inline-block';
      yesBtn.disabled = false;
      yesBtn.textContent = 'Igen, mutasd újra 💖';
    }, 5000);
    
  } else if (currentState === 'restartOffer') {
    resetToStart();
  }
}

yesBtn.addEventListener('click', handleYesClick);

document.addEventListener('click', (e) => {
  if (!e.target.closest('.btn')) spawnClickHeart(e.clientX, e.clientY);
});
