const mongoose = require("mongoose");
const Dashboard = require("../models/Dashboard");
const Task = require("../models/Task");

function normalizeCoverUrl(value) {
  if (value === "") return "";
  if (typeof value !== "string" || value.length > 2000) return null;
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) ||
        !url.hostname ||
        url.username ||
        url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

function isValidDashboardIcon(value) {
  if (typeof value !== "string" || value.length > 1400000) return false;
  if (value === "" || !value.startsWith("data:")) return value.length <= 32;

  const match = value.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) return false;

  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length === 0 || bytes.length > 1024 * 1024) return false;

  if (match[1] === "png") {
    return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  if (match[1] === "jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  return bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP";
}

async function ensureDefaultDashboard(userId) {
  let dashboard = await Dashboard.findOne({ owner: userId, name: "Geral", isArchived: false });
  if (!dashboard) {
    dashboard = await Dashboard.create({ name: "Geral", owner: userId, position: 0 });
  }
  await Task.updateMany(
    { user: userId, $or: [{ dashboard: { $exists: false } }, { dashboard: null }] },
    { $set: { dashboard: dashboard._id } },
  );
  return dashboard;
}

const listDashboards = async (req, res) => {
  try {
    await ensureDefaultDashboard(req.userId);
    const dashboards = await Dashboard.find({ owner: req.userId, isArchived: false }).sort({ position: 1, createdAt: 1 });
    return res.status(200).json({ dashboards });
  } catch (error) {
    console.error("Erro ao listar dashboards:", error);
    return res.status(500).json({ message: "Não foi possível listar os dashboards." });
  }
};

const createDashboard = async (req, res) => {
  try {
    const { name, coverUrl, icon } = req.body;
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "O nome do dashboard é obrigatório." });
    }
    if (name.trim().length > 80) {
      return res.status(400).json({ message: "O nome do dashboard deve ter no máximo 80 caracteres." });
    }
    const normalizedCoverUrl = coverUrl === undefined ? "" : normalizeCoverUrl(coverUrl);
    if (normalizedCoverUrl === null) {
      return res.status(400).json({ message: "A capa deve usar uma URL HTTP ou HTTPS válida de até 2000 caracteres." });
    }
    if (icon !== undefined && !isValidDashboardIcon(icon)) {
      return res.status(400).json({ message: "O ícone deve ser um emoji/ícone curto ou uma imagem PNG, JPEG ou WEBP válida de até 1 MB." });
    }
    const count = await Dashboard.countDocuments({ owner: req.userId, isArchived: false });
    const dashboard = await Dashboard.create({
      name: name.trim(),
      owner: req.userId,
      coverUrl: normalizedCoverUrl,
      icon: icon ?? "📄",
      position: count,
    });
    return res.status(201).json({ dashboard });
  } catch (error) {
    console.error("Erro ao criar dashboard:", error);
    return res.status(500).json({ message: "Não foi possível criar o dashboard." });
  }
};

const updateDashboard = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "ID do dashboard inválido." });
    }
    const { name, coverUrl, icon, isFavorite, position } = req.body;
    const dashboard = await Dashboard.findOne({ _id: req.params.id, owner: req.userId, isArchived: false });
    if (!dashboard) {
      return res.status(404).json({ message: "Dashboard não encontrado." });
    }
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ message: "O nome do dashboard não pode ficar vazio." });
      }
      if (name.trim().length > 80) {
        return res.status(400).json({ message: "O nome do dashboard deve ter no máximo 80 caracteres." });
      }
      dashboard.name = name.trim();
    }
    if (coverUrl !== undefined) {
      const normalizedCoverUrl = normalizeCoverUrl(coverUrl);
      if (normalizedCoverUrl === null) {
        return res.status(400).json({ message: "A capa deve usar uma URL HTTP ou HTTPS válida de até 2000 caracteres." });
      }
      dashboard.coverUrl = normalizedCoverUrl;
    }
    if (icon !== undefined) {
      if (!isValidDashboardIcon(icon)) {
        return res.status(400).json({ message: "O ícone deve ser um emoji/ícone curto ou uma imagem PNG, JPEG ou WEBP válida de até 1 MB." });
      }
      dashboard.icon = icon;
    }
    if (isFavorite !== undefined) {
      if (typeof isFavorite !== "boolean") {
        return res.status(400).json({ message: "O favorito deve ser verdadeiro ou falso." });
      }
      dashboard.isFavorite = isFavorite;
    }
    if (position !== undefined) {
      if (!Number.isInteger(position) || position < 0) {
        return res.status(400).json({ message: "A posição deve ser um número inteiro não negativo." });
      }
      dashboard.position = position;
    }
    await dashboard.save();
    return res.status(200).json({ dashboard });
  } catch (error) {
    console.error("Erro ao atualizar dashboard:", error);
    return res.status(500).json({ message: "Não foi possível atualizar o dashboard." });
  }
};

const duplicateDashboard = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "ID do dashboard inválido." });
    }
    const original = await Dashboard.findOne({ _id: req.params.id, owner: req.userId, isArchived: false });
    if (!original) {
      return res.status(404).json({ message: "Dashboard não encontrado." });
    }
    const count = await Dashboard.countDocuments({ owner: req.userId, isArchived: false });
    const dashboard = await Dashboard.create({
      name: `${original.name} (cópia)`,
      owner: req.userId,
      coverUrl: original.coverUrl,
      icon: original.icon,
      position: count,
    });
    const originalTasks = await Task.find({ user: req.userId, dashboard: original._id }).lean();
    if (originalTasks.length) {
      await Task.insertMany(originalTasks.map(({ _id, createdAt, updatedAt, ...task }) => ({
        ...task, user: req.userId, dashboard: dashboard._id,
      })));
    }
    return res.status(201).json({ dashboard, copiedTasks: originalTasks.length });
  } catch (error) {
    console.error("Erro ao duplicar dashboard:", error);
    return res.status(500).json({ message: "Não foi possível duplicar o dashboard." });
  }
};

const archiveDashboard = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "ID do dashboard inválido." });
    }
    const dashboard = await Dashboard.findOne({ _id: req.params.id, owner: req.userId, isArchived: false });
    if (!dashboard) {
      return res.status(404).json({ message: "Dashboard não encontrado." });
    }
    const activeCount = await Dashboard.countDocuments({ owner: req.userId, isArchived: false });
    if (activeCount <= 1) {
      return res.status(400).json({ message: "Você precisa manter pelo menos um dashboard." });
    }
    if (dashboard.name === "Geral") {
      return res.status(400).json({ message: "O dashboard Geral não pode ser enviado para a lixeira nesta etapa." });
    }
    dashboard.isArchived = true;
    await dashboard.save();
    return res.status(200).json({ message: "Dashboard movido para a lixeira.", dashboard });
  } catch (error) {
    console.error("Erro ao arquivar dashboard:", error);
    return res.status(500).json({ message: "Não foi possível arquivar o dashboard." });
  }
};

module.exports = { listDashboards, createDashboard, updateDashboard, duplicateDashboard, archiveDashboard };
