import { getAuthorizedAxiosIntance } from "../../../../utils/axiosConfig";

const ROBOT_MONITORING_UPSTREAM_ORIGIN = "http://10.228.114.109:8787";
const ROBOT_MONITORING_PROXY_PATH = "/robot-monitoring";
const axiosInstance = await getAuthorizedAxiosIntance();
const MACHINE_FIELDS = [
  "MACHINE_ID",
  "MACHINE_CODE",
  "MACHINE_NAME",
  "FACTORY",
  "LINE",
  "MACHINE_TYPE",
  "CATEGORY",
  "LOCATION",
  "LOCATION_ORDER",
  "IP_ADDRESS",
  "CURRENT_STATUS",
  "CURRENT_ERROR_ID",
  "LAST_UPDATE",
  "ENABLED",
  "CREATED_AT",
  "START_TIME_CURRENT_STATUS",
  "ROBOT_ID",
];

const asEnabled = (value) => {
  if (typeof value === "string") {
    return ["true", "1", "y", "yes", "enabled"].includes(value.trim().toLowerCase());
  }
  return value === true || value === 1;
};

const buildMonitoringUrl = (robotId, include3dView = false) => {
  if (robotId === null || robotId === undefined || robotId === "") return "";
  const url = new URL("/", ROBOT_MONITORING_UPSTREAM_ORIGIN);
  url.searchParams.set("robot", String(robotId));
  if (include3dView) url.searchParams.set("view", "3d");
  return url.href;
};

const mapMachine = (machine, index) => {
  const apiFields = Object.fromEntries(MACHINE_FIELDS.map((field) => [field, machine?.[field] ?? null]));
  const robotId = apiFields.ROBOT_ID;
  const factoryCode = String(apiFields.FACTORY ?? "");
  const lineCode = String(apiFields.LINE ?? "");
  const machineId = apiFields.MACHINE_ID ?? robotId ?? apiFields.MACHINE_CODE ?? index;
  const locationOrder = Number(apiFields.LOCATION_ORDER);

  return {
    ...machine,
    ...apiFields,
    id: String(machineId),
    lineId: `${factoryCode}-${lineCode}`,
    code: apiFields.MACHINE_CODE ?? "",
    name: apiFields.MACHINE_NAME ?? "",
    model: apiFields.MACHINE_TYPE ?? "",
    description: [apiFields.CATEGORY, apiFields.LOCATION, apiFields.IP_ADDRESS].filter(Boolean).join(" | "),
    enabled: asEnabled(apiFields.ENABLED),
    sortOrder: Number.isFinite(locationOrder) ? locationOrder : index,
    viewUrl: buildMonitoringUrl(robotId, true),
    viewFullUrl: buildMonitoringUrl(robotId),
  };
};

const getResponseRows = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.Data)) return data.Data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

export const getRobotMonitoring = async (selectedFactory) => {
  if (!axiosInstance || !selectedFactory) return [];
  const response = await axiosInstance.post("api/Fatp/getRobotMonitoring", {
    factory: selectedFactory,
  });
  return getResponseRows(response.data).map(mapMachine);
};

const sortByOrder = (items) => [...items].sort((a, b) => a.sortOrder - b.sortOrder);

// Create a view of the current API response while keeping the API fields on
// each machine and adding the normalized fields used by the monitoring UI.
export const createRobotInventory = (machines = []) => {
  const robots = sortByOrder(machines);
  const factoryByCode = new Map();
  const lineById = new Map();

  robots.forEach((robot) => {
    const factoryCode = String(robot.FACTORY ?? "");
    const lineCode = String(robot.LINE ?? "");
    if (!factoryCode) return;

    if (!factoryByCode.has(factoryCode)) {
      factoryByCode.set(factoryCode, {
        id: factoryCode,
        code: factoryCode,
        name: factoryCode,
        description: "",
        sortOrder: factoryByCode.size,
      });
    }

    const lineId = `${factoryCode}-${lineCode}`;
    if (!lineById.has(lineId)) {
      lineById.set(lineId, {
        id: lineId,
        factoryId: factoryCode,
        code: lineCode,
        name: lineCode,
        sortOrder: lineById.size,
      });
    }
  });

  const factories = [...factoryByCode.values()];
  const lines = [...lineById.values()];
  const getRobotById = (robotId) => robots.find((robot) => robot.id === String(robotId)) || null;
  const getFactoryById = (factoryId) => factories.find((factory) => factory.id === factoryId) || null;
  const getLineById = (lineId) => lines.find((line) => line.id === lineId) || null;
  const getLinesByFactory = (factoryId) => sortByOrder(lines.filter((line) => line.factoryId === factoryId));
  const getRobotsByLine = (lineId) => sortByOrder(robots.filter((robot) => robot.lineId === lineId));
  const getRobotContext = (robotId) => {
    const robot = getRobotById(robotId);
    if (!robot) return null;
    const line = getLineById(robot.lineId);
    const factory = line ? getFactoryById(line.factoryId) : null;
    return line && factory ? { robot, line, factory } : null;
  };

  return {
    factories,
    lines,
    robots,
    getFactories: () => sortByOrder(factories),
    getLines: () => sortByOrder(lines),
    getRobots: () => robots,
    getFactoryById,
    getLineById,
    getRobotById,
    getLinesByFactory,
    getRobotsByLine,
    getRobotContext,
  };
};

export const getRobotUrlStatus = (robot) => {
  if (!robot?.enabled) return "disabled";
  return getSafeMonitoringUrl(robot?.viewUrl) ? "configured" : "missing";
};

// Only HTTP(S) URLs without embedded credentials can be rendered or opened.
export const getSafeMonitoringUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const parsed = new URL(value.trim());
    if (!["http:", "https:"].includes(parsed.protocol)) return "";
    if (parsed.username || parsed.password) return "";
    return parsed.href;
  } catch {
    return "";
  }
};

// Route this fixed internal monitoring host through the React dev server so
// browsers only need network access to the application host.
export const getMonitoringEmbedUrl = (value) => {
  const safeUrl = getSafeMonitoringUrl(value);
  if (!safeUrl) return "";

  try {
    const source = new URL(safeUrl);
    if (source.origin !== ROBOT_MONITORING_UPSTREAM_ORIGIN || typeof window === "undefined") {
      return safeUrl;
    }

    const proxyUrl = new URL(`${ROBOT_MONITORING_PROXY_PATH}${source.pathname}`, window.location.origin);
    proxyUrl.search = source.search;
    proxyUrl.hash = source.hash;
    return proxyUrl.href;
  } catch {
    return "";
  }
};

export const isPlaceholderMonitoringUrl = (value) => {
  try {
    return new URL(value).hostname.endsWith(".example.invalid");
  } catch {
    return false;
  }
};

const robotRepository = {
  getRobotMonitoring,
  createRobotInventory,
  getRobotUrlStatus,
  getSafeMonitoringUrl,
  getMonitoringEmbedUrl,
};

export default robotRepository;
