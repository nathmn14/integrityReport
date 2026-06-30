const storageService = require('../services/storage.service');

function formatAttachments(files = []) {
  return files.map((file) => ({
    originalName: file.originalname,
    filename: file.filename,
    mimetype: file.mimetype,
    size: file.size,
  }));
}

async function createReport(req, res, next) {
  try {
    const report = await storageService.createReport({
      ...req.validatedData,
      attachments: formatAttachments(req.files),
    });

    res.status(201).json({
      success: true,
      message: 'Votre signalement a été enregistré avec succès.',
      data: {
        id: report.id,
        reference: report.reference,
        createdAt: report.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getReports(req, res, next) {
  try {
    const reports = await storageService.getAllReports();
    const safeReports = reports.map(({ id, reference, fraudType, status, createdAt, isAnonymous }) => ({
      id,
      reference,
      fraudType,
      status,
      createdAt,
      isAnonymous,
    }));

    res.json({ success: true, data: safeReports });
  } catch (err) {
    next(err);
  }
}

async function getReportById(req, res, next) {
  try {
    const report = await storageService.getReportById(req.params.id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Signalement introuvable.',
      });
    }

    const { description, personsInvolved, location, date, attachments, ...safe } = report;
    res.json({
      success: true,
      data: {
        ...safe,
        hasAttachments: attachments.length > 0,
        attachmentCount: attachments.length,
      },
    });
  } catch (err) {
    next(err);
  }
}

function healthCheck(_req, res) {
  res.json({
    success: true,
    message: 'Le serveur fonctionne correctement.',
    timestamp: new Date().toISOString(),
  });
}

module.exports = {
  createReport,
  getReports,
  getReportById,
  healthCheck,
};
