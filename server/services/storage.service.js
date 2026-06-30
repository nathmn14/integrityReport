const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const config = require('../config');

async function ensureDataFile() {
  const dir = path.dirname(config.dataFile);
  await fs.mkdir(dir, { recursive: true });
  try {
    await fs.access(config.dataFile);
  } catch {
    await fs.writeFile(config.dataFile, '[]', 'utf-8');
  }
}

async function readReports() {
  await ensureDataFile();
  const content = await fs.readFile(config.dataFile, 'utf-8');
  return JSON.parse(content);
}

async function writeReports(reports) {
  await ensureDataFile();
  await fs.writeFile(config.dataFile, JSON.stringify(reports, null, 2), 'utf-8');
}

function generateReference(reports) {
  const year = new Date().getFullYear();
  const prefix = `SIG-${year}-`;
  const existing = reports
    .filter((r) => r.reference && r.reference.startsWith(prefix))
    .map((r) => parseInt(r.reference.replace(prefix, ''), 10))
    .filter((n) => !Number.isNaN(n));

  const next = existing.length > 0 ? Math.max(...existing) + 1 : 1;
  return `${prefix}${String(next).padStart(5, '0')}`;
}

async function createReport(reportData) {
  const reports = await readReports();
  const now = new Date().toISOString();
  const id = uuidv4();

  const report = {
    id,
    reference: generateReference(reports),
    ...reportData,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  };

  reports.push(report);
  await writeReports(reports);
  return report;
}

async function getAllReports() {
  return readReports();
}

async function getReportById(id) {
  const reports = await readReports();
  return reports.find((r) => r.id === id) || null;
}

module.exports = {
  createReport,
  getAllReports,
  getReportById,
};
