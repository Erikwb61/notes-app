// Notizen-App - Lokale Speicherung mit localStorage

class NotesApp {
    constructor() {
        this.notes = this.loadNotes();
        this.currentNoteId = null;
        this.initElements();
        this.bindEvents();
        this.renderNotes();
    }

    initElements() {
        this.container = document.getElementById('notes-container');
        this.emptyState = document.getElementById('empty-state');
        this.addBtn = document.getElementById('add-note-btn');
        this.modal = document.getElementById('note-modal');
        this.closeModalBtn = document.getElementById('close-modal');
        this.saveBtn = document.getElementById('save-note');
        this.deleteBtn = document.getElementById('delete-note');
        this.titleInput = document.getElementById('note-title');
        this.contentInput = document.getElementById('note-content');
    }

    bindEvents() {
        this.addBtn.addEventListener('click', () => this.openModal());
        this.closeModalBtn.addEventListener('click', () => this.closeModal());
        this.saveBtn.addEventListener('click', () => this.saveNote());
        this.deleteBtn.addEventListener('click', () => this.deleteNote());
        
        // Schließen mit Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeModal();
        });

        // Schließen bei Klick außerhalb
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) this.closeModal();
        });
    }

    loadNotes() {
        const saved = localStorage.getItem('notes');
        return saved ? JSON.parse(saved) : [];
    }

    saveNotes() {
        localStorage.setItem('notes', JSON.stringify(this.notes));
    }

    renderNotes() {
        this.container.innerHTML = '';
        
        if (this.notes.length === 0) {
            this.emptyState.classList.remove('hidden');
            return;
        }
        
        this.emptyState.classList.add('hidden');
        
        // Sortiere nach Datum (neueste zuerst)
        const sortedNotes = [...this.notes].sort((a, b) => b.updatedAt - a.updatedAt);
        
        sortedNotes.forEach(note => {
            const card = this.createNoteCard(note);
            this.container.appendChild(card);
        });
    }

    createNoteCard(note) {
        const card = document.createElement('div');
        card.className = 'note-card';
        card.innerHTML = `
            <h3>${this.escapeHtml(note.title || 'Unbenannt')}</h3>
            <p>${this.escapeHtml(note.content || '').substring(0, 150)}${note.content?.length > 150 ? '...' : ''}</p>
            <span class="note-date">${this.formatDate(note.updatedAt)}</span>
        `;
        card.addEventListener('click', () => this.openModal(note.id));
        return card;
    }

    openModal(noteId = null) {
        this.currentNoteId = noteId;
        
        if (noteId) {
            const note = this.notes.find(n => n.id === noteId);
            this.titleInput.value = note.title || '';
            this.contentInput.value = note.content || '';
            this.deleteBtn.classList.remove('hidden');
        } else {
            this.titleInput.value = '';
            this.contentInput.value = '';
            this.deleteBtn.classList.add('hidden');
        }
        
        this.modal.classList.remove('hidden');
        this.titleInput.focus();
    }

    closeModal() {
        this.modal.classList.add('hidden');
        this.currentNoteId = null;
    }

    saveNote() {
        const title = this.titleInput.value.trim();
        const content = this.contentInput.value.trim();
        
        if (!title && !content) {
            this.closeModal();
            return;
        }

        if (this.currentNoteId) {
            // Bearbeiten
            const note = this.notes.find(n => n.id === this.currentNoteId);
            note.title = title;
            note.content = content;
            note.updatedAt = Date.now();
        } else {
            // Neue Notiz
            const newNote = {
                id: Date.now().toString(),
                title: title || 'Unbenannt',
                content: content,
                createdAt: Date.now(),
                updatedAt: Date.now()
            };
            this.notes.push(newNote);
        }
        
        this.saveNotes();
        this.renderNotes();
        this.closeModal();
    }

    deleteNote() {
        if (this.currentNoteId && confirm('Notiz wirklich löschen?')) {
            this.notes = this.notes.filter(n => n.id !== this.currentNoteId);
            this.saveNotes();
            this.renderNotes();
            this.closeModal();
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const isToday = date.toDateString() === now.toDateString();
        
        if (isToday) {
            return date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
        }
        
        return date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
    }
}

// App starten
document.addEventListener('DOMContentLoaded', () => {
    new NotesApp();
});