(() => {
  'use strict';

  // ── Configuration ──────────────────────────────────────────
  const DUE_DATE = new Date('2026-06-15T18:00:00Z');
  const UPDATE_INTERVAL_MS = 30_000; // 30 seconds

  // ── DOM References ─────────────────────────────────────────
  const card = document.querySelector('[data-testid="test-todo-card"]');
  const titleEl = document.querySelector('[data-testid="test-todo-title"]');
  const checkbox = document.querySelector('[data-testid="test-todo-complete-toggle"]');
  const statusBadge = document.querySelector('[data-testid="test-todo-status"]');
  const timeRemEl = document.querySelector('[data-testid="test-todo-time-remaining"]');
  const editBtn = document.querySelector('[data-testid="test-todo-edit-button"]');
  const deleteBtn = document.querySelector('[data-testid="test-todo-delete-button"]');

  // ── Time Remaining ─────────────────────────────────────────
  function getTimeRemainingText(dueDate) {
    const now = Date.now();
    const diff = dueDate.getTime() - now;
    const absDiff = Math.abs(diff);

    const minutes = Math.floor(absDiff / 60_000);
    const hours = Math.floor(absDiff / 3_600_000);
    const days = Math.floor(absDiff / 86_400_000);

    if (Math.abs(diff) < 60_000) {
      return { text: 'Due now!', urgency: 'overdue' };
    }

    if (diff < 0) {
      // Overdue
      if (days >= 1) {
        return { text: `Overdue by ${days} day${days > 1 ? 's' : ''}`, urgency: 'overdue' };
      }
      if (hours >= 1) {
        return { text: `Overdue by ${hours} hour${hours > 1 ? 's' : ''}`, urgency: 'overdue' };
      }
      return { text: `Overdue by ${minutes} minute${minutes > 1 ? 's' : ''}`, urgency: 'overdue' };
    }

    // Future
    if (days >= 2) {
      return { text: `Due in ${days} days`, urgency: days <= 3 ? 'urgent' : 'normal' };
    }
    if (days === 1 || (hours >= 24 && hours < 48)) {
      return { text: 'Due tomorrow', urgency: 'urgent' };
    }
    if (hours >= 1) {
      return { text: `Due in ${hours} hour${hours > 1 ? 's' : ''}`, urgency: 'urgent' };
    }
    return { text: `Due in ${minutes} minute${minutes > 1 ? 's' : ''}`, urgency: 'urgent' };
  }

  function updateTimeRemaining() {
    const { text, urgency } = getTimeRemainingText(DUE_DATE);

    timeRemEl.textContent = text;
    timeRemEl.classList.remove('is-urgent', 'is-overdue');

    if (urgency === 'overdue') {
      timeRemEl.classList.add('is-overdue');
    } else if (urgency === 'urgent') {
      timeRemEl.classList.add('is-urgent');
    }
  }

  // Initial update + interval
  updateTimeRemaining();
  setInterval(updateTimeRemaining, UPDATE_INTERVAL_MS);

  // ── Checkbox Toggle ────────────────────────────────────────
  function setDoneState(isDone) {
    if (isDone) {
      card.classList.add('is-done');
      updateStatus('Done', 'status--done');
    } else {
      card.classList.remove('is-done');
      updateStatus('In Progress', 'status--in-progress');
    }
  }

  function updateStatus(label, cssClass) {
    statusBadge.className = 'status-badge ' + cssClass;
    statusBadge.setAttribute('aria-label', 'Status: ' + label);
    // Keep the dot, update text
    const dot = statusBadge.querySelector('.status-dot');
    statusBadge.textContent = '';
    if (dot) statusBadge.appendChild(dot);
    statusBadge.append(' ' + label);
  }

  checkbox.addEventListener('change', () => {
    setDoneState(checkbox.checked);
  });

  // ── Edit Button ────────────────────────────────────────────
  editBtn.addEventListener('click', () => {
    console.log('edit clicked');
  });

  // ── Delete Button ──────────────────────────────────────────
  deleteBtn.addEventListener('click', () => {
    alert('Delete clicked');
  });

  // ── Premium Smooth Hover Effect ──────────────────────────────
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  });

})();
