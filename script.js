const pages = [...document.querySelectorAll('.page')];
const audio = document.getElementById('birthdayAudio');
const musicButton = document.getElementById('musicButton');
const editor = document.getElementById('editorDialog');
const toast = document.getElementById('toast');

function goTo(id) {
  pages.forEach(page => page.classList.toggle('active', page.id === id));
  window.scrollTo({top: 0, behavior: 'smooth'});
}
document.querySelectorAll('[data-page]').forEach(button => button.addEventListener('click', () => goTo(button.dataset.page)));
document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => goTo(button.dataset.open)));
document.getElementById('homeLink').addEventListener('click', event => { event.preventDefault(); goTo('welcome'); });

document.getElementById('yesButton').addEventListener('click', () => goTo('tease'));
document.getElementById('noButton').addEventListener('click', () => {
  document.getElementById('welcomeMessage').textContent = 'Oh nooo! The surprise is getting impatient 🥺';
  document.getElementById('noButton').textContent = 'Okay YES! 💙';
  document.getElementById('noButton').onclick = () => goTo('tease');
});

document.getElementById('blowButton').addEventListener('click', () => {
  document.getElementById('flames').classList.add('off');
  document.getElementById('cakeMessage').textContent = 'Wish sent to the universe! May it come true. ✨';
  document.getElementById('blowButton').textContent = 'Wish made! 💫';
  confetti();
});

document.getElementById('replayButton').addEventListener('click', () => {
  document.getElementById('flames').classList.remove('off');
  document.getElementById('cakeMessage').textContent = 'Take a deep breath and make a wish!';
  document.getElementById('blowButton').textContent = 'Blow out the candles 🕯️';
  document.getElementById('welcomeMessage').textContent = 'Choose carefully... hehe!';
  document.getElementById('noButton').textContent = 'NO 🙈';
  document.getElementById('noButton').onclick = null;
  goTo('welcome');
});

musicButton.addEventListener('click', async () => {
  if (audio.paused) {
    try { await audio.play(); musicButton.innerHTML = '♫ <span>Pause</span>'; }
    catch { showToast('Add a file named birthday-song.mp3 next to index.html to enable music.'); }
  } else { audio.pause(); musicButton.innerHTML = '♫ <span>Music</span>'; }
});

// Personalization editor
const nameInput = document.getElementById('nameInput');
const senderInput = document.getElementById('senderInput');
const messageInput = document.getElementById('messageInput');
const defaultMessage = document.getElementById('letterCopy').textContent.trim();
function applyPersonalization(data) {
  document.querySelectorAll('[data-recipient]').forEach(el => el.textContent = data.name || 'bestie');
  document.getElementById('signature').textContent = (data.sender || 'Someone who loves you') + ' ♡';
  document.getElementById('letterCopy').textContent = data.message || defaultMessage;
}
function loadPersonalization() {
  let data = {};
  try { data = JSON.parse(localStorage.getItem('birthdayPersonalization') || '{}'); } catch {}
  applyPersonalization(data);
  nameInput.value = data.name || '';
  senderInput.value = data.sender || '';
  messageInput.value = data.message || defaultMessage;
}
document.getElementById('editButton').addEventListener('click', () => editor.showModal());
document.getElementById('editorForm').addEventListener('submit', event => {
  if (event.submitter && event.submitter.value === 'save') {
    event.preventDefault();
    const data = {name: nameInput.value.trim(), sender: senderInput.value.trim(), message: messageInput.value.trim()};
    localStorage.setItem('birthdayPersonalization', JSON.stringify(data));
    applyPersonalization(data);
    editor.close();
    showToast('Your birthday page has been updated! 💗');
  }
});
loadPersonalization();

// Photo wall: compressed thumbnails are stored locally so they remain after refresh.
const photoPicker = document.getElementById('photoPicker');
const photoWall = document.getElementById('photoWall');
function renderPhotos() {
  let photos = [];
  try { photos = JSON.parse(localStorage.getItem('birthdayPhotos') || '[]'); } catch {}
  photoWall.innerHTML = '';
  if (!photos.length) {
    [['🌷','Every picture tells a story.'],['📷','Add a moment you never want to forget.'],['💌','The best memories are made together.']].forEach(([emoji, text]) => {
      const note = document.createElement('div'); note.className = 'memory-note';
      const icon = document.createElement('span'); icon.textContent = emoji;
      const p = document.createElement('p'); p.textContent = text;
      note.append(icon,p); photoWall.append(note);
    });
    return;
  }
  photos.forEach((src, index) => {
    const card = document.createElement('div'); card.className = 'photo-card';
    const img = document.createElement('img'); img.src = src; img.alt = `Birthday memory ${index+1}`;
    const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label','Remove photo');
    remove.addEventListener('click', () => {
      photos.splice(index,1); localStorage.setItem('birthdayPhotos', JSON.stringify(photos)); renderPhotos();
    });
    card.append(img,remove); photoWall.append(card);
  });
}
function compressImage(file) {
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const max = 1000, scale = Math.min(1, max / Math.max(image.width,image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.width*scale); canvas.height = Math.round(image.height*scale);
        canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
        resolve(canvas.toDataURL('image/jpeg', .78));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
photoPicker.addEventListener('change', async event => {
  const files = [...event.target.files].filter(file => file.type.startsWith('image/')).slice(0,12);
  if (!files.length) return;
  try {
    const existing = JSON.parse(localStorage.getItem('birthdayPhotos') || '[]');
    const additions = await Promise.all(files.map(compressImage));
    const updated = [...existing, ...additions].slice(0,12);
    localStorage.setItem('birthdayPhotos', JSON.stringify(updated));
    renderPhotos();
    showToast('Your memories have been added! 📸');
  } catch { showToast('Could not save these photos. Try fewer or smaller images.'); }
  photoPicker.value = '';
});
renderPhotos();

function showToast(message) {
  toast.textContent = message; toast.classList.add('show');
  clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}
function confetti() {
  const symbols = ['✦','♥','•','✧'];
  for (let i=0;i<55;i++) {
    const piece = document.createElement('span');
    piece.textContent = symbols[i%symbols.length];
    piece.style.cssText = `position:fixed;z-index:40;left:${Math.random()*100}vw;top:-20px;pointer-events:none;color:${['#d43d4b','#4aa6d1','#f0b84c'][i%3]};font-size:${12+Math.random()*18}px;transition:transform 1.9s ease,opacity 1.9s ease`;
    document.body.append(piece);
    requestAnimationFrame(() => { piece.style.transform=`translate(${(Math.random()-.5)*180}px,${innerHeight+60}px) rotate(${Math.random()*600}deg)`; piece.style.opacity='0'; });
    setTimeout(()=>piece.remove(),2000);
  }
}
