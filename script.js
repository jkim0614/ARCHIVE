const paper = document.getElementById('paper');
const aboutView = document.getElementById('view-about');
const docView = document.getElementById('view-doc1');
let tool = 'MARKER', isDrawing = false, startX, startY, activeBox;

// 1. SETUP: Load images immediately
// We still use JS for this loop because writing 88 img tags in HTML is annoying
docView.innerHTML = Array.from({length: 88}, (_, i) => 
    `<img src="assets/cia${String(i+1).padStart(2,'0')}.jpg" class="page">`
).join('');

// 2. SWITCHING VIEWS (Simpler Logic)
function switchView(viewName) {
    if (viewName === 'about') {
        aboutView.classList.remove('hidden');
        docView.classList.add('hidden');
    } else {
        aboutView.classList.add('hidden');
        docView.classList.remove('hidden');
    }
    loadNotes(); // Reload notes (shared list)
}

// 3. TOOLS & INTERACTION (Same as before)
function toggleTool() {
    tool = (tool === 'MARKER') ? 'STAMP' : 'MARKER';
    paper.dataset.tool = tool; 
    document.getElementById('mode-display').innerText = `TOOL: ${tool}`;
    document.getElementById('tool-btn').classList.toggle('active');
}

// Event Listeners attached directly
paper.onmousedown = (e) => {
    if (e.target.closest('.notes')) return;
    const rect = paper.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (tool === 'STAMP') {
        paper.insertAdjacentHTML('beforeend', `<div class="stamp" style="left:${x-40}px; top:${y-20}px">APPROVED</div>`);
    } else {
        isDrawing = true;
        startX = x; startY = y;
        activeBox = document.createElement('div');
        activeBox.className = 'redaction';
        activeBox.style.left = x + 'px';
        activeBox.style.top = y + 'px';
        paper.appendChild(activeBox);
    }
};

paper.onmousemove = (e) => {
    if (!isDrawing) return;
    const rect = paper.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    activeBox.style.width = Math.abs(x - startX) + 'px';
    activeBox.style.height = Math.abs(y - startY) + 'px';
    activeBox.style.left = Math.min(x, startX) + 'px';
    activeBox.style.top = Math.min(y, startY) + 'px';
};

paper.onmouseup = () => isDrawing = false;

// 4. NOTES (Simplified to one list)
function addNote(input) {
    if (!input.value) return;
    const notes = JSON.parse(localStorage.getItem('site_notes') || "[]");
    notes.push(input.value);
    localStorage.setItem('site_notes', JSON.stringify(notes));
    input.value = '';
    loadNotes();   
}

function loadNotes() {
    const notes = JSON.parse(localStorage.getItem('site_notes') || "[]");
    document.getElementById('note-list').innerHTML = notes.map(n => `<div class="note-item">${n}</div>`).join('');
}

// Load notes on start
loadNotes();