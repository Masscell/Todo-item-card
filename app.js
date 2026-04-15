(() => {
  'use strict';

  // ── State ──────────────────────────────────────────
  let state = {
    dueDate: new Date('2026-06-15T18:00:00Z'),
    priority: 'high',
    status: 'In Progress',
    title: 'Redesign Dashboard UI',
    description: 'Revamp the analytics dashboard with new chart components, updated color palette, and improved data visualisation for the Q2 release. Make sure it scales up cleanly for marketing material, including adjusting high-density data points on line charts and converting hardcoded legends into interactive toggles.',
    isDone: false
  };

  const UPDATE_INTERVAL_MS = 30_000;
  let timerInterval;

  // ── DOM References ─────────────────────────────────────────
  const card = document.querySelector('[data-testid="test-todo-card"]');
  const readView = document.getElementById('read-view');
  
  // Read View Elements
  const titleEl = document.querySelector('[data-testid="test-todo-title"]');
  const descEl = document.querySelector('[data-testid="test-todo-description"]');
  const checkbox = document.querySelector('[data-testid="test-todo-complete-toggle"]');
  const statusSelect = document.querySelector('[data-testid="test-todo-status-control"]');
  const priorityIndicator = document.querySelector('[data-testid="test-todo-priority-indicator"]');
  const dueDateEl = document.querySelector('[data-testid="test-todo-due-date"]');
  const timeRemEl = document.querySelector('[data-testid="test-todo-time-remaining"]');
  const overdueBadge = document.querySelector('[data-testid="test-todo-overdue-indicator"]');
  const timeWrapper = document.querySelector('.time-remaining-wrapper');
  
  const editBtn = document.querySelector('[data-testid="test-todo-edit-button"]');
  const deleteBtn = document.querySelector('[data-testid="test-todo-delete-button"]');
  const expandBtn = document.querySelector('[data-testid="test-todo-expand-toggle"]');
  const collapseSection = document.querySelector('[data-testid="test-todo-collapsible-section"]');

  // Edit View Elements
  const editForm = document.querySelector('[data-testid="test-todo-edit-form"]');
  const editTitleInput = document.querySelector('[data-testid="test-todo-edit-title-input"]');
  const editDescInput = document.querySelector('[data-testid="test-todo-edit-description-input"]');
  const editPrioritySelect = document.querySelector('[data-testid="test-todo-edit-priority-select"]');
  const editDueDateInput = document.querySelector('[data-testid="test-todo-edit-due-date-input"]');
  const cancelBtn = document.querySelector('[data-testid="test-todo-cancel-button"]');


  // ── Sync UI with State ─────────────────────────────────────
  function render() {
    titleEl.textContent = state.title;
    descEl.textContent = state.description;
    
    // Priority
    card.setAttribute('data-priority', state.priority);

    // Status / Done State
    if (state.status === 'Done' || state.isDone) {
      state.status = 'Done';
      state.isDone = true;
      card.classList.add('is-done');
      checkbox.checked = true;
    } else {
      card.classList.remove('is-done');
      checkbox.checked = false;
    }
    
    statusSelect.value = state.status;
    statusSelect.setAttribute('data-val', state.status);

    // Due Date
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    dueDateEl.textContent = state.dueDate.toLocaleDateString(undefined, options);
    dueDateEl.setAttribute('datetime', state.dueDate.toISOString());

    updateTimeRemaining();
    
    // Check if we need to show the expand button
    checkExpandability();
  }


  // ── Time Remaining Logic ───────────────────────────────────
  function getTimeRemainingText(dueDate) {
    if (state.isDone) {
      return { text: 'Completed', urgency: 'none', isOverdue: false };
    }

    const now = Date.now();
    const diff = dueDate.getTime() - now;
    const absDiff = Math.abs(diff);

    const minutes = Math.floor(absDiff / 60_000);
    const hours = Math.floor(absDiff / 3_600_000);
    const days = Math.floor(absDiff / 86_400_000);

    if (Math.abs(diff) < 60_000) {
      return { text: 'Due now!', urgency: 'overdue', isOverdue: true };
    }

    if (diff < 0) {
      // Overdue
      if (days >= 1) return { text: `Overdue by ${days} day${days > 1 ? 's' : ''}`, urgency: 'overdue', isOverdue: true };
      if (hours >= 1) return { text: `Overdue by ${hours} hour${hours > 1 ? 's' : ''}`, urgency: 'overdue', isOverdue: true };
      return { text: `Overdue by ${minutes} min${minutes > 1 ? 's' : ''}`, urgency: 'overdue', isOverdue: true };
    }

    // Future
    if (days >= 2) return { text: `Due in ${days} days`, urgency: days <= 3 ? 'urgent' : 'normal', isOverdue: false };
    if (days === 1 || (hours >= 24 && hours < 48)) return { text: 'Due tomorrow', urgency: 'urgent', isOverdue: false };
    if (hours >= 1) return { text: `Due in ${hours} hour${hours > 1 ? 's' : ''}`, urgency: 'urgent', isOverdue: false };
    return { text: `Due in ${minutes} min${minutes > 1 ? 's' : ''}`, urgency: 'urgent', isOverdue: false };
  }

  function updateTimeRemaining() {
    const { text, urgency, isOverdue } = getTimeRemainingText(state.dueDate);

    timeRemEl.textContent = text;
    timeRemEl.classList.remove('is-urgent');
    timeWrapper.classList.remove('is-overdue');

    if (isOverdue && !state.isDone) {
      timeWrapper.classList.add('is-overdue');
      overdueBadge.removeAttribute('hidden');
    } else {
      overdueBadge.setAttribute('hidden', '');
      if (urgency === 'urgent') timeRemEl.classList.add('is-urgent');
    }

    // Manage interval
    if (state.isDone) {
      clearInterval(timerInterval);
      timerInterval = null;
    } else if (!timerInterval) {
      timerInterval = setInterval(updateTimeRemaining, UPDATE_INTERVAL_MS);
    }
  }


  // ── Status & Checkbox Sync ─────────────────────────────────
  checkbox.addEventListener('change', () => {
    if (checkbox.checked) {
      state.isDone = true;
      state.status = 'Done';
    } else {
      state.isDone = false;
      state.status = 'Pending';
    }
    render();
  });

  statusSelect.addEventListener('change', (e) => {
    state.status = e.target.value;
    state.isDone = (state.status === 'Done');
    render();
  });


  // ── Expand / Collapse ──────────────────────────────────────
  function checkExpandability() {
    // If text is naturally short, hide the toggle button.
    const isOverflown = collapseSection.scrollHeight > collapseSection.clientHeight;
    if (!isOverflown && collapseSection.classList.contains('is-collapsed')) {
       // Wait, line-clamp might cause clientHeight to be exactly the clamp height.
       // It's a bit tricky to detect line-clamp purely without a wrapper. We rely on scrollHeight.
    }
  }

  let isExpanded = false;
  expandBtn.addEventListener('click', () => {
    isExpanded = !isExpanded;
    expandBtn.setAttribute('aria-expanded', isExpanded);
    
    if (isExpanded) {
      collapseSection.classList.remove('is-collapsed');
      expandBtn.textContent = "Show less";
    } else {
      collapseSection.classList.add('is-collapsed');
      expandBtn.textContent = "Show more";
    }
  });


  // ── Edit Mode Logic ────────────────────────────────────────
  function padZero(num) { return num.toString().padStart(2, '0'); }
  
  function getDatetimeLocalString(date) {
    // Format: YYYY-MM-DDThh:mm
    return date.getFullYear() +
      '-' + padZero(date.getMonth() + 1) +
      '-' + padZero(date.getDate()) +
      'T' + padZero(date.getHours()) +
      ':' + padZero(date.getMinutes());
  }

  function openEditMode() {
    readView.setAttribute('hidden', '');
    editForm.removeAttribute('hidden');
    
    // Populate
    editTitleInput.value = state.title;
    editDescInput.value = state.description;
    editPrioritySelect.value = state.priority;
    editDueDateInput.value = getDatetimeLocalString(state.dueDate);
    
    // Focus management
    editTitleInput.focus();
  }

  function closeEditMode() {
    editForm.setAttribute('hidden', '');
    readView.removeAttribute('hidden');
    editBtn.focus();
  }

  editBtn.addEventListener('click', openEditMode);

  cancelBtn.addEventListener('click', closeEditMode);

  editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    state.title = editTitleInput.value.trim();
    state.description = editDescInput.value.trim();
    state.priority = editPrioritySelect.value;
    
    const parsedDate = new Date(editDueDateInput.value);
    if (!isNaN(parsedDate)) {
      state.dueDate = parsedDate;
    }
    
    render();
    closeEditMode();
  });


  // ── Premium Smooth Hover Effect ──────────────────────────────
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  });

  // ── Init ───────────────────────────────────────────────────
  render();

})();
