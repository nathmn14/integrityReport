const VALID_FRAUD_TYPES = [
  'fraude-financiere',
  'conflit-interets',
  'corruption',
  'discrimination',
  'securite-travail',
  'autre',
];

function sanitize(text) {
  if (typeof text !== 'string') return '';
  return text.replace(/<[^>]*>/g, '').trim();
}

function parseBoolean(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const lower = value.toLowerCase().trim();
    if (lower === 'true') return true;
    if (lower === 'false') return false;
  }
  return null;
}

function isValidDate(dateStr) {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return false;
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return date <= today;
}

function validateReport(req, res, next) {
  const errors = [];
  const body = req.body || {};

  const fraudType = sanitize(body.fraudType);
  if (!fraudType) {
    errors.push({ field: 'fraudType', message: 'Le type de fraude est obligatoire.' });
  } else if (!VALID_FRAUD_TYPES.includes(fraudType)) {
    errors.push({ field: 'fraudType', message: 'Le type de fraude sélectionné est invalide.' });
  }

  const description = sanitize(body.description);
  if (!description) {
    errors.push({ field: 'description', message: 'La description est obligatoire.' });
  } else if (description.length < 20) {
    errors.push({
      field: 'description',
      message: 'La description doit contenir au moins 20 caractères.',
    });
  }

  const date = sanitize(body.date);
  if (!date) {
    errors.push({ field: 'date', message: 'La date de l\'incident est obligatoire.' });
  } else if (!isValidDate(date)) {
    errors.push({
      field: 'date',
      message: 'La date doit être valide et ne peut pas être dans le futur.',
    });
  }

  const location = sanitize(body.location);
  if (!location) {
    errors.push({ field: 'location', message: 'Le lieu de l\'incident est obligatoire.' });
  }

  const isAnonymous = parseBoolean(body.isAnonymous);
  if (isAnonymous === null) {
    errors.push({
      field: 'isAnonymous',
      message: 'Veuillez indiquer si vous souhaitez rester anonyme.',
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Les données soumises sont invalides.',
      errors,
    });
  }

  req.validatedData = {
    fraudType,
    description,
    date,
    location,
    personsInvolved: sanitize(body.personsInvolved) || null,
    isAnonymous,
  };

  next();
}

module.exports = { validateReport, sanitize, VALID_FRAUD_TYPES };
