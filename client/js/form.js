const FormManager = (() => {
  const TOTAL_STEPS = 4;
  const MAX_FILES = 5;
  const MAX_FILE_SIZE = 10 * 1024 * 1024;
  const ALLOWED_TYPES = [
    'image/jpeg', 'image/png', 'image/webp',
    'application/pdf', 'video/mp4', 'video/webm',
  ];

  const STEP_LABELS = [
    'Type de fraude',
    'Description de l\'incident',
    'Pièces jointes',
    'Confidentialité',
  ];

  const ENCOURAGEMENTS = [
    'Merci de prendre le temps de nous informer. Chaque détail compte.',
    'Vous êtes sur la bonne voie. Décrivez la situation aussi précisément que possible.',
    'Les pièces jointes sont optionnelles, mais elles peuvent aider l\'analyse.',
    'Dernière étape ! Votre courage fait la différence pour tous.',
  ];

  const FRAUD_LABELS = {
    'fraude-financiere': 'Fraude financière',
    'conflit-interets': 'Conflit d\'intérêts',
    'corruption': 'Corruption',
    'discrimination': 'Discrimination ou harcèlement',
    'securite-travail': 'Sécurité au travail',
    'autre': 'Autre',
  };

  let currentStep = 1;
  let selectedFiles = [];

  const form = document.getElementById('report-form');
  const steps = form.querySelectorAll('.form-step');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const btnSubmit = document.getElementById('btn-submit');
  const progressFill = document.getElementById('progress-fill');
  const progressLabel = document.getElementById('progress-label');
  const progressBar = document.querySelector('.progress-bar');
  const encouragement = document.getElementById('encouragement');
  const fileInput = document.getElementById('attachments');
  const fileList = document.getElementById('file-list');
  const formSummary = document.getElementById('form-summary');
  const globalError = document.getElementById('form-global-error');
  const confirmationSection = document.getElementById('confirmation');
  const referenceNumber = document.getElementById('reference-number');

  function showError(fieldId, message) {
    const errorEl = document.getElementById(`${fieldId}-error`);
    const inputEl = document.getElementById(fieldId);
    if (errorEl) errorEl.textContent = message;
    if (inputEl) inputEl.classList.add('error');
  }

  function clearError(fieldId) {
    const errorEl = document.getElementById(`${fieldId}-error`);
    const inputEl = document.getElementById(fieldId);
    if (errorEl) errorEl.textContent = '';
    if (inputEl) inputEl.classList.remove('error');
  }

  function clearAllErrors() {
    ['fraudType', 'description', 'date', 'location', 'isAnonymous', 'attachments'].forEach(clearError);
    globalError.hidden = true;
    globalError.textContent = '';
  }

  function updateProgress() {
    const percent = (currentStep / TOTAL_STEPS) * 100;
    progressFill.style.width = `${percent}%`;
    progressBar.setAttribute('aria-valuenow', percent);
    progressLabel.textContent = `Étape ${currentStep} sur ${TOTAL_STEPS} — ${STEP_LABELS[currentStep - 1]}`;
    encouragement.textContent = ENCOURAGEMENTS[currentStep - 1];
  }

  function showStep(step) {
    currentStep = step;
    steps.forEach((s) => {
      s.classList.toggle('active', parseInt(s.dataset.step, 10) === step);
    });

    btnPrev.hidden = step === 1;
    btnNext.hidden = step === TOTAL_STEPS;
    btnSubmit.hidden = step !== TOTAL_STEPS;

    updateProgress();

    if (step === TOTAL_STEPS) {
      buildSummary();
    }
  }

  function validateStep(step) {
    clearAllErrors();
    let valid = true;

    if (step === 1) {
      const fraudType = document.getElementById('fraudType').value;
      if (!fraudType) {
        showError('fraudType', 'Veuillez sélectionner un type de fraude.');
        valid = false;
      }
    }

    if (step === 2) {
      const description = document.getElementById('description').value.trim();
      const date = document.getElementById('date').value;
      const location = document.getElementById('location').value.trim();

      if (!description) {
        showError('description', 'La description est obligatoire.');
        valid = false;
      } else if (description.length < 20) {
        showError('description', 'La description doit contenir au moins 20 caractères.');
        valid = false;
      }

      if (!date) {
        showError('date', 'La date est obligatoire.');
        valid = false;
      } else {
        const selected = new Date(date);
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        if (selected > today) {
          showError('date', 'La date ne peut pas être dans le futur.');
          valid = false;
        }
      }

      if (!location) {
        showError('location', 'Le lieu est obligatoire.');
        valid = false;
      }
    }

    if (step === 3) {
      for (const file of selectedFiles) {
        if (!ALLOWED_TYPES.includes(file.type)) {
          showError('attachments', `Format non autorisé : ${file.name}`);
          valid = false;
          break;
        }
        if (file.size > MAX_FILE_SIZE) {
          showError('attachments', `${file.name} dépasse 10 Mo.`);
          valid = false;
          break;
        }
      }
    }

    if (step === 4) {
      const anonymous = form.querySelector('input[name="isAnonymous"]:checked');
      if (!anonymous) {
        showError('isAnonymous', 'Veuillez indiquer si vous souhaitez rester anonyme.');
        valid = false;
      }
    }

    return valid;
  }

  function buildSummary() {
    const fraudType = document.getElementById('fraudType').value;
    const description = document.getElementById('description').value.trim();
    const date = document.getElementById('date').value;
    const location = document.getElementById('location').value.trim();
    const anonymous = form.querySelector('input[name="isAnonymous"]:checked');

    formSummary.innerHTML = `
      <strong>Récapitulatif</strong><br>
      Type : ${FRAUD_LABELS[fraudType] || fraudType}<br>
      Date : ${date}<br>
      Lieu : ${location}<br>
      Description : ${description.substring(0, 80)}${description.length > 80 ? '…' : ''}<br>
      Pièces jointes : ${selectedFiles.length} fichier(s)<br>
      Anonyme : ${anonymous && anonymous.value === 'true' ? 'Oui' : 'Non'}
    `;
  }

  function renderFileList() {
    fileList.innerHTML = '';
    selectedFiles.forEach((file, index) => {
      const li = document.createElement('li');
      const size = (file.size / 1024).toFixed(0);
      li.innerHTML = `
        <span>${file.name} (${size} Ko)</span>
        <button type="button" class="file-list__remove" data-index="${index}" aria-label="Supprimer ${file.name}">&times;</button>
      `;
      fileList.appendChild(li);
    });

    fileList.querySelectorAll('.file-list__remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedFiles.splice(parseInt(btn.dataset.index, 10), 1);
        renderFileList();
      });
    });
  }

  function handleFileSelect(e) {
    const newFiles = Array.from(e.target.files);

    for (const file of newFiles) {
      if (selectedFiles.length >= MAX_FILES) {
        showError('attachments', 'Maximum 5 fichiers autorisés.');
        break;
      }
      if (!ALLOWED_TYPES.includes(file.type)) {
        showError('attachments', `Format non autorisé : ${file.name}`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        showError('attachments', `${file.name} dépasse 10 Mo.`);
        continue;
      }
      selectedFiles.push(file);
    }

    clearError('attachments');
    renderFileList();
    fileInput.value = '';
  }

  function buildFormData() {
    const data = new FormData();
    data.append('fraudType', document.getElementById('fraudType').value);
    data.append('description', document.getElementById('description').value.trim());
    data.append('date', document.getElementById('date').value);
    data.append('location', document.getElementById('location').value.trim());

    const persons = document.getElementById('personsInvolved').value.trim();
    if (persons) data.append('personsInvolved', persons);

    const anonymous = form.querySelector('input[name="isAnonymous"]:checked');
    data.append('isAnonymous', anonymous.value);

    selectedFiles.forEach((file) => {
      data.append('attachments', file);
    });

    return data;
  }

  function setLoading(loading) {
    btnSubmit.disabled = loading;
    btnSubmit.classList.toggle('btn--loading', loading);
    btnSubmit.querySelector('.btn__loader').hidden = !loading;
    btnPrev.disabled = loading;
  }

  function showConfirmation(reference) {
    document.getElementById('formulaire').hidden = true;
    confirmationSection.hidden = false;
    referenceNumber.textContent = reference;
    confirmationSection.scrollIntoView({ behavior: 'smooth' });
  }

  function displayServerErrors(errors) {
    if (!errors || !errors.length) return;
    errors.forEach(({ field, message }) => {
      if (field === 'attachments') {
        showError('attachments', message);
      } else {
        showError(field, message);
      }
    });

    const stepMap = { fraudType: 1, description: 2, date: 2, location: 2, isAnonymous: 4, attachments: 3 };
    const firstField = errors[0].field;
    if (stepMap[firstField]) showStep(stepMap[firstField]);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateStep(4)) return;

    clearAllErrors();
    setLoading(true);

    try {
      const { ok, status, data } = await API.submitReport(buildFormData());

      if (ok && data.success) {
        form.reset();
        selectedFiles = [];
        renderFileList();
        showConfirmation(data.data.reference);
      } else if (status === 413) {
        globalError.hidden = false;
        globalError.textContent = data.message;
      } else if (data.errors) {
        displayServerErrors(data.errors);
        globalError.hidden = false;
        globalError.textContent = data.message || 'Veuillez corriger les erreurs ci-dessus.';
      } else {
        globalError.hidden = false;
        globalError.textContent = data.message || 'Une erreur est survenue. Veuillez réessayer.';
      }
    } catch {
      globalError.hidden = false;
      globalError.textContent = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
    } finally {
      setLoading(false);
    }
  }

  function init() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').setAttribute('max', today);

    btnNext.addEventListener('click', () => {
      if (validateStep(currentStep)) showStep(currentStep + 1);
    });

    btnPrev.addEventListener('click', () => {
      showStep(currentStep - 1);
    });

    fileInput.addEventListener('change', handleFileSelect);
    form.addEventListener('submit', handleSubmit);

    form.querySelectorAll('.form-input').forEach((input) => {
      input.addEventListener('input', () => clearError(input.id));
    });

    document.getElementById('btn-home').addEventListener('click', () => {
      confirmationSection.hidden = true;
      document.getElementById('formulaire').hidden = false;
      currentStep = 1;
      showStep(1);
    });

    showStep(1);
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => FormManager.init());
