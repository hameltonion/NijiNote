'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('note-form');
  const titleInput = document.getElementById('note-title');
  const contentInput = document.getElementById('note-content');
  const idInput = document.getElementById('note-id');
  const list = document.getElementById('notes-list');
  const notice = document.getElementById('app-notice');
  const count = document.getElementById('note-count');
  const search = document.getElementById('search-notes');
  const charCount = document.getElementById('char-count');
  const saveButton = document.getElementById('save-button');
  const cancelButton = document.getElementById('cancel-edit');
  let notes = [];

  try {
    await Notebox.prepareCsrfForms();
  } catch (error) {
    Notebox.showNotice(notice, error.message);
  }

  function formatDate(value) {
    if (!value) return 'Date unavailable';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Date unavailable';
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);
  }

  function updateCount() {
    count.textContent = String(notes.length);
  }

  function makeNoteCard(note) {
    const article = document.createElement('article');
    article.className = 'note-card';

    const top = document.createElement('div');
    top.className = 'note-card-top';
    const date = document.createElement('span');
    date.className = 'note-date';
    date.textContent = formatDate(note.updatedAt || note.createdAt);
    const actions = document.createElement('div');
    actions.className = 'note-actions';

    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'icon-button';
    edit.setAttribute('aria-label', `Edit ${note.title}`);
    edit.title = 'Edit note';
    edit.textContent = 'Edit';
    edit.addEventListener('click', () => beginEdit(note));

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'icon-button icon-button-danger';
    remove.setAttribute('aria-label', `Delete ${note.title}`);
    remove.title = 'Delete note';
    remove.textContent = 'Delete';
    remove.addEventListener('click', () => deleteNote(note.id));

    actions.append(edit, remove);
    top.append(date, actions);

    const heading = document.createElement('h3');
    heading.className = 'note-card-title';
    heading.textContent = note.title;
    const body = document.createElement('p');
    body.className = 'note-card-content';
    body.textContent = note.content;

    article.append(top, heading, body);
    return article;
  }

  function renderNotes() {
    const query = search.value.trim().toLowerCase();
    const filtered = notes.filter((note) =>
      String(note.title || '').toLowerCase().includes(query) ||
      String(note.content || '').toLowerCase().includes(query)
    );
    list.replaceChildren();
    updateCount();

    if (notes.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      const mark = document.createElement('div');
      mark.className = 'empty-mark';
      mark.textContent = '✎';
      const heading = document.createElement('h3');
      heading.textContent = 'Nothing written yet.';
      const copy = document.createElement('p');
      copy.textContent = 'Your first note can start in the panel on the left.';
      empty.append(mark, heading, copy);
      list.append(empty);
      return;
    }

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state compact-empty';
      empty.textContent = 'No notes match that search.';
      list.append(empty);
      return;
    }

    filtered.forEach((note) => list.append(makeNoteCard(note)));
  }

  async function loadNotes() {
    list.innerHTML = '<div class="loading-state">Loading your notes…</div>';
    try {
      const response = await Notebox.apiFetch('/api/notes');
      if (Notebox.redirectIfUnauthorized(response)) return;
      if (!response.ok) throw new Error((await Notebox.responseMessage(response)) || `Could not load notes (HTTP ${response.status}).`);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('The notes endpoint must return a JSON array.');
      notes = data;
      renderNotes();
    } catch (error) {
      Notebox.showNotice(notice, error.message || 'Unable to load notes.');
      list.replaceChildren();
    }
  }

  function resetEditor() {
    form.reset();
    idInput.value = '';
    charCount.textContent = '0 / 5000';
    document.getElementById('editor-eyebrow').textContent = 'NEW NOTE';
    document.getElementById('editor-title').textContent = 'Put it into words.';
    saveButton.innerHTML = 'Save note <span aria-hidden="true">→</span>';
    cancelButton.hidden = true;
  }

  function beginEdit(note) {
    idInput.value = String(note.id);
    titleInput.value = note.title || '';
    contentInput.value = note.content || '';
    charCount.textContent = `${contentInput.value.length} / 5000`;
    document.getElementById('editor-eyebrow').textContent = 'EDITING NOTE';
    document.getElementById('editor-title').textContent = 'Make it clearer.';
    saveButton.textContent = 'Update note';
    cancelButton.hidden = false;
    titleInput.focus();
    document.querySelector('.editor-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function deleteNote(id) {
    const note = notes.find((item) => String(item.id) === String(id));
    if (!window.confirm(`Delete “${note ? note.title : 'this note'}”? This cannot be undone.`)) return;
    try {
      const response = await Notebox.apiFetch(`/api/notes/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (Notebox.redirectIfUnauthorized(response)) return;
      if (!response.ok) throw new Error((await Notebox.responseMessage(response)) || `Delete failed (HTTP ${response.status}).`);
      notes = notes.filter((item) => String(item.id) !== String(id));
      if (String(idInput.value) === String(id)) resetEditor();
      Notebox.showNotice(notice, 'Note deleted.', 'success');
      renderNotes();
    } catch (error) {
      Notebox.showNotice(notice, error.message || 'Unable to delete this note.');
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();
    const editingId = idInput.value;
    if (!title || !content) {
      Notebox.showNotice(notice, 'Both title and note content are required.');
      return;
    }

    saveButton.disabled = true;
    try {
      const response = await Notebox.apiFetch(editingId ? `/api/notes/${encodeURIComponent(editingId)}` : '/api/notes', {
        method: editingId ? 'PUT' : 'POST',
        body: { title, content }
      });
      if (Notebox.redirectIfUnauthorized(response)) return;
      if (!response.ok) throw new Error((await Notebox.responseMessage(response)) || `Save failed (HTTP ${response.status}).`);
      const saved = await response.json();
      if (editingId) {
        notes = notes.map((note) => String(note.id) === String(editingId) ? saved : note);
        Notebox.showNotice(notice, 'Your note has been updated.', 'success');
      } else {
        notes.unshift(saved);
        Notebox.showNotice(notice, 'Your note has been saved.', 'success');
      }
      resetEditor();
      renderNotes();
    } catch (error) {
      Notebox.showNotice(notice, error.message || 'Unable to save this note.');
    } finally {
      saveButton.disabled = false;
    }
  });

  cancelButton.addEventListener('click', resetEditor);
  search.addEventListener('input', renderNotes);
  contentInput.addEventListener('input', () => {
    charCount.textContent = `${contentInput.value.length} / 5000`;
  });

  await loadNotes();
});
