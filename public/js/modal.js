(function () {
  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.hidden = false;
    const firstInput = modal.querySelector(
      '[data-auth-panel]:not([hidden]) input, button:not(.modal-close)',
    );
    if (firstInput) {
      firstInput.focus();
    }
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
  }

  function switchAuthMode(mode) {
    const modal = document.getElementById('signin-modal');
    if (!modal) return;
    const panels = modal.querySelectorAll('[data-auth-panel]');
    panels.forEach((panel) => {
      panel.hidden = panel.getAttribute('data-auth-panel') !== mode;
    });
    const activePanel = modal.querySelector(
      `[data-auth-panel="${mode}"] input`,
    );
    if (activePanel) {
      activePanel.focus();
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const modalId = trigger.getAttribute('data-open-modal');
        if (modalId === 'signin-modal') {
          switchAuthMode('signin');
        }
        openModal(modalId);
      });
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal(btn.closest('.modal-backdrop'));
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (event) => {
        if (event.target === backdrop) {
          closeModal(backdrop);
        }
      });
    });

    document.querySelectorAll('[data-switch-auth]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchAuthMode(btn.getAttribute('data-switch-auth'));
      });
    });

    document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const wrapper = btn.closest('.password-field-wrapper');
        const input = wrapper?.querySelector('input');
        if (!input) return;
        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        btn.setAttribute('aria-pressed', String(isHidden));
        btn.setAttribute(
          'aria-label',
          isHidden ? 'Hide password' : 'Show password',
        );
        const eyeIcon = btn.querySelector('.icon-eye');
        const eyeOffIcon = btn.querySelector('.icon-eye-off');
        if (eyeIcon) eyeIcon.hidden = isHidden;
        if (eyeOffIcon) eyeOffIcon.hidden = !isHidden;
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        document
          .querySelectorAll('.modal-backdrop:not([hidden])')
          .forEach((modal) => closeModal(modal));
      }
    });

    let pendingDeleteForm = null;
    const deleteModal = document.getElementById('delete-modal');
    const confirmDeleteBtn = document.getElementById('confirm-delete-btn');

    document.querySelectorAll('.delete-form').forEach((form) => {
      form.addEventListener('submit', (event) => {
        if (!deleteModal) return;
        event.preventDefault();
        pendingDeleteForm = form;
        openModal('delete-modal');
      });
    });

    if (confirmDeleteBtn) {
      confirmDeleteBtn.addEventListener('click', () => {
        if (pendingDeleteForm) {
          const formToSubmit = pendingDeleteForm;
          pendingDeleteForm = null;
          closeModal(deleteModal);
          formToSubmit.submit();
        }
      });
    }

    const signinModal = document.getElementById('signin-modal');
    if (signinModal) {
      const initialMode = signinModal.getAttribute('data-initial-mode');
      if (initialMode === 'signin' || initialMode === 'signup') {
        switchAuthMode(initialMode);
        openModal('signin-modal');
      }
    }
  });
})();
