const config = require('../config');

function errorMiddleware(err, req, res, _next) {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success: false,
      message: 'Un ou plusieurs fichiers dépassent la taille maximale autorisée (10 Mo).',
    });
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({
      success: false,
      message: 'Vous ne pouvez joindre que 5 fichiers maximum.',
    });
  }

  if (err.message === 'TYPE_FICHIER_INVALIDE') {
    return res.status(400).json({
      success: false,
      message: 'Type de fichier non autorisé. Formats acceptés : JPEG, PNG, WebP, PDF, MP4, WebM.',
    });
  }

  if (config.nodeEnv === 'development') {
    console.error('[Erreur]', err.message);
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Une erreur interne est survenue. Veuillez réessayer.',
  });
}

module.exports = errorMiddleware;
