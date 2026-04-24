// DOM Elements
const memoGrid = document.getElementById('memo-grid');
const fab = document.getElementById('fab');
const modalOverlay = document.getElementById('modal-overlay');
const closeModalBtn = document.getElementById('close-modal');
const saveMemoBtn = document.getElementById('save-memo');
const titleInput = document.getElementById('memo-title-input');
const contentInput = document.getElementById('memo-content-input');
const modalTitle = document.getElementById('modal-title');

// State
let memos = JSON.parse(localStorage.getItem('neomemo_data')) || [];
let editingId = null;

// Initialize
function init() {
    lucide.createIcons();
    renderMemos();
}

// Render Memos
function renderMemos() {
    memoGrid.innerHTML = '';

    if (memos.length === 0) {
        memoGrid.innerHTML = `
            <div class="empty-state">
                <i data-lucide="notebook-pen"></i>
                <h2>No memos yet</h2>
                <p>Click the + button to create your first note.</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    // Sort memos by date (newest first)
    const sortedMemos = [...memos].sort((a, b) => b.updatedAt - a.updatedAt);

    sortedMemos.forEach(memo => {
        const card = document.createElement('div');
        card.className = 'memo-card';
        
        // Format date
        const date = new Date(memo.updatedAt);
        const dateString = date.toLocaleDateString(undefined, { 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        // Escape HTML to prevent XSS
        const safeTitle = escapeHTML(memo.title || 'Untitled');
        const safeContent = escapeHTML(memo.content);

        card.innerHTML = `
            <h3>${safeTitle}</h3>
            <p>${safeContent}</p>
            <div class="memo-footer">
                <span>${dateString}</span>
                <div class="memo-actions">
                    <button class="icon-button edit" data-id="${memo.id}" title="Edit">
                        <i data-lucide="pencil" style="width: 16px; height: 16px;"></i>
                    </button>
                    <button class="icon-button delete" data-id="${memo.id}" title="Delete">
                        <i data-lucide="trash-2" style="width: 16px; height: 16px;"></i>
                    </button>
                </div>
            </div>
        `;

        // Add event listeners for edit and delete
        card.addEventListener('click', (e) => {
            // Prevent triggering if clicked on action buttons
            if (e.target.closest('.memo-actions')) return;
            openModal(memo.id);
        });

        const editBtn = card.querySelector('.edit');
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openModal(memo.id);
        });

        const deleteBtn = card.querySelector('.delete');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm('Are you sure you want to delete this memo?')) {
                deleteMemo(memo.id);
            }
        });

        memoGrid.appendChild(card);
    });

    lucide.createIcons();
}

// Utility to escape HTML
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag])
    );
}

// Save Memos to LocalStorage
function saveToStorage() {
    localStorage.setItem('neomemo_data', JSON.stringify(memos));
}

// Open Modal
function openModal(id = null) {
    editingId = id;
    if (id) {
        const memo = memos.find(m => m.id === id);
        if (memo) {
            titleInput.value = memo.title;
            contentInput.value = memo.content;
            modalTitle.textContent = 'Edit Memo';
        }
    } else {
        titleInput.value = '';
        contentInput.value = '';
        modalTitle.textContent = 'New Memo';
    }
    
    modalOverlay.classList.remove('hidden');
    // Focus title input after small delay for transition
    setTimeout(() => titleInput.focus(), 100);
}

// Close Modal
function closeModal() {
    modalOverlay.classList.add('hidden');
    editingId = null;
}

// Save Memo
function saveMemo() {
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!content && !title) {
        alert('Please enter a title or content.');
        return;
    }

    const now = Date.now();

    if (editingId) {
        // Edit existing
        const index = memos.findIndex(m => m.id === editingId);
        if (index !== -1) {
            memos[index] = {
                ...memos[index],
                title,
                content,
                updatedAt: now
            };
        }
    } else {
        // Create new
        const newMemo = {
            id: generateId(),
            title,
            content,
            createdAt: now,
            updatedAt: now
        };
        memos.push(newMemo);
    }

    saveToStorage();
    renderMemos();
    closeModal();
}

// Delete Memo
function deleteMemo(id) {
    memos = memos.filter(m => m.id !== id);
    saveToStorage();
    renderMemos();
}

// Generate unique ID
function generateId() {
    return Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
}

// Event Listeners
fab.addEventListener('click', () => openModal());
closeModalBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
        closeModal();
    }
});

saveMemoBtn.addEventListener('click', saveMemo);

// Allow saving with Ctrl+Enter or Cmd+Enter
document.addEventListener('keydown', (e) => {
    if (!modalOverlay.classList.contains('hidden')) {
        if (e.key === 'Escape') {
            closeModal();
        } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            saveMemo();
        }
    }
});

// Run Init
init();
