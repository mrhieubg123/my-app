import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import FactoryOutlinedIcon from "@mui/icons-material/FactoryOutlined";
import FullscreenRoundedIcon from "@mui/icons-material/FullscreenRounded";
import FullscreenExitRoundedIcon from "@mui/icons-material/FullscreenExitRounded";
import LinkRoundedIcon from "@mui/icons-material/LinkRounded";
import MenuOpenRoundedIcon from "@mui/icons-material/MenuOpenRounded";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import PrecisionManufacturingOutlinedIcon from "@mui/icons-material/PrecisionManufacturingOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setParam } from "../../../Redux/Actions/paramSlice";
import {
  createRobotInventory,
  getRobotMonitoring,
  getMonitoringEmbedUrl,
  getRobotUrlStatus,
  getSafeMonitoringUrl,
  isPlaceholderMonitoringUrl,
} from "./data/robotRepository";
import { AppBreadcrumbs, PageHeader, RobotStatusChip, SMART_FACTORY_PATH } from "./components/Shared";

const normalize = (value) => value?.toLocaleLowerCase() || "";

const RobotTree = ({ inventory, robotContext, onSelectRobot, onSelectLine, onSelectFactory, collapsed }) => {
  const [search, setSearch] = useState("");
  const [openFactories, setOpenFactories] = useState(() => new Set([robotContext?.factory.id].filter(Boolean)));
  const [openLines, setOpenLines] = useState(() => new Set([robotContext?.line.id].filter(Boolean)));
  const query = normalize(search.trim());
  const factories = useMemo(() => inventory.getFactories(), [inventory]);

  const treeData = useMemo(() => factories.map((factory) => {
    const factoryMatches = normalize(`${factory.code} ${factory.name} ${factory.description}`).includes(query);
    const lines = inventory.getLinesByFactory(factory.id).map((line) => {
      const lineRobots = inventory.getRobotsByLine(line.id);
      const lineMatches = normalize(`${line.code} ${line.name}`).includes(query);
      const matchingRobots = query && !factoryMatches && !lineMatches
        ? lineRobots.filter((robot) => normalize(`${robot.code} ${robot.name} ${robot.model}`).includes(query))
        : lineRobots;
      return { line, robots: matchingRobots, visible: !query || factoryMatches || lineMatches || matchingRobots.length > 0 };
    }).filter((entry) => entry.visible);
    return { factory, lines, visible: !query || factoryMatches || lines.length > 0 };
  }).filter((entry) => entry.visible), [factories, inventory, query]);

  useEffect(() => {
    if (robotContext?.factory?.id) setOpenFactories((current) => new Set(current).add(robotContext.factory.id));
    if (robotContext?.line?.id) setOpenLines((current) => new Set(current).add(robotContext.line.id));
  }, [robotContext?.factory?.id, robotContext?.line?.id]);

  const toggleSet = (setter, id) => setter((current) => {
    const next = new Set(current);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  return (
    <Paper variant="outlined" sx={{ width: collapsed ? 66 : 300, flex: `0 0 ${collapsed ? 66 : 300}px`, borderRadius: 3, overflow: "hidden", borderColor: "divider", boxShadow: 2, transition: "width 180ms ease, flex-basis 180ms ease", alignSelf: "stretch", bgcolor: "background.conponent" }}>
      {collapsed ? (
        <Tooltip title="Factory and robot navigation" placement="right">
          <Box sx={{ p: 1.5, display: "grid", placeItems: "center", color: "primary.main" }}><AccountTreeOutlinedIcon /></Box>
        </Tooltip>
      ) : (
        <>
          <Box sx={{ p: 1.5 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 750, mb: 1 }}>Asset navigation</Typography>
            <TextField
              size="small"
              fullWidth
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search factory, line, robot"
              sx={{ bgcolor: "background.conponent" }}
              inputProps={{ "aria-label": "Search factory, line, or robot" }}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> }}
            />
          </Box>
          <Divider />
          <List dense disablePadding sx={{ p: 1, maxHeight: "calc(100vh - 300px)", overflowY: "auto" }}>
            {treeData.map(({ factory, lines }) => {
              const factoryOpen = openFactories.has(factory.id) || !!query;
              return (
                <React.Fragment key={factory.id}>
                  <ListItemButton onClick={() => onSelectFactory(factory.id)} sx={{ borderRadius: 1.5, py: 0.65 }}>
                    <FactoryOutlinedIcon fontSize="small" color="primary" sx={{ mr: 1 }} />
                    <ListItemText primary={factory.name} primaryTypographyProps={{ variant: "body2", fontWeight: 700, noWrap: true }} />
                    <IconButton size="small" aria-label={`${factoryOpen ? "Collapse" : "Expand"} ${factory.name}`} onClick={(event) => { event.stopPropagation(); toggleSet(setOpenFactories, factory.id); }}>
                      {factoryOpen ? <ExpandMoreRoundedIcon fontSize="small" /> : <ChevronRightRoundedIcon fontSize="small" />}
                    </IconButton>
                  </ListItemButton>
                  {factoryOpen && lines.map(({ line, robots: lineRobots }) => {
                    const lineOpen = openLines.has(line.id) || !!query;
                    return (
                      <React.Fragment key={line.id}>
                        <ListItemButton onClick={() => onSelectLine(line.id)} sx={{ ml: 1.5, pl: 1, borderRadius: 1.5, py: 0.45 }}>
                          <AccountTreeOutlinedIcon fontSize="small" sx={{ mr: 1, color: "text.secondary" }} />
                          <ListItemText primary={`${line.code} · ${line.name}`} primaryTypographyProps={{ variant: "caption", fontWeight: 650, noWrap: true }} />
                          <IconButton size="small" aria-label={`${lineOpen ? "Collapse" : "Expand"} ${line.name}`} onClick={(event) => { event.stopPropagation(); toggleSet(setOpenLines, line.id); }}>
                            {lineOpen ? <ExpandMoreRoundedIcon fontSize="small" /> : <ChevronRightRoundedIcon fontSize="small" />}
                          </IconButton>
                        </ListItemButton>
                        {lineOpen && lineRobots.map((robot) => (
                          <ListItemButton
                            key={robot.id}
                            selected={robot.id === robotContext?.robot.id}
                            onClick={() => onSelectRobot(robot.id)}
                            sx={{ ml: 3, pl: 1, py: 0.35, minHeight: 31, borderRadius: 1.5, "&.Mui-selected": { bgcolor: "action.selected", color: "primary.main" }, "&.Mui-selected:hover": { bgcolor: "action.selected" } }}
                          >
                            <PrecisionManufacturingOutlinedIcon sx={{ fontSize: 15, mr: 1, color: robot.id === robotContext?.robot.id ? "primary.main" : "text.disabled" }} />
                            <ListItemText primary={robot.code} primaryTypographyProps={{ variant: "caption", fontWeight: robot.id === robotContext?.robot.id ? 750 : 450, noWrap: true }} />
                          </ListItemButton>
                        ))}
                      </React.Fragment>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </List>
        </>
      )}
    </Paper>
  );
};

const RobotViewer = () => {
  const { robotId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const selectedFactoryCode = useSelector((state) => state.param.params.Factory);
  const viewerRef = useRef(null);
  const lastSyncedRobotRef = useRef(null);
  const [collapsed, setCollapsed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [fullscreenActive, setFullscreenActive] = useState(false);
  const [machines, setMachines] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(true);
  const [inventoryError, setInventoryError] = useState(false);
  const inventory = useMemo(() => createRobotInventory(machines), [machines]);
  const robotContext = inventory.getRobotContext(robotId);
  const rawUrl = robotContext?.robot?.viewFullUrl || "";
  const safeUrl = getSafeMonitoringUrl(rawUrl);
  const embedUrl = getMonitoringEmbedUrl(rawUrl);
  const urlStatus = robotContext ? getRobotUrlStatus(robotContext.robot) : "missing";
  const fullscreenFallback = expanded && !fullscreenActive;

  useEffect(() => {
    let active = true;
    setMachines([]);
    setInventoryError(false);
    setInventoryLoading(true);

    if (!selectedFactoryCode) {
      setInventoryLoading(false);
      return () => { active = false; };
    }

    getRobotMonitoring(selectedFactoryCode)
      .then((data) => { if (active) setMachines(data); })
      .catch(() => { if (active) setInventoryError(true); })
      .finally(() => { if (active) setInventoryLoading(false); });

    return () => { active = false; };
  }, [selectedFactoryCode]);

  useEffect(() => {
    const context = inventory.getRobotContext(robotId);
    if (!context || lastSyncedRobotRef.current === robotId) return;
    lastSyncedRobotRef.current = robotId;
    if (context?.factory?.code && context.factory.code !== selectedFactoryCode) {
      dispatch(setParam({ params: { Factory: context.factory.code } }));
    }
  }, [inventory, robotId, selectedFactoryCode, dispatch]);

  useEffect(() => {
    const syncFullscreenState = () => setFullscreenActive(document.fullscreenElement === viewerRef.current);
    document.addEventListener("fullscreenchange", syncFullscreenState);
    return () => document.removeEventListener("fullscreenchange", syncFullscreenState);
  }, []);

  const handleFullscreen = async () => {
    if (document.fullscreenElement === viewerRef.current) {
      await document.exitFullscreen?.();
      return;
    }
    if (viewerRef.current?.requestFullscreen) {
      try {
        await viewerRef.current.requestFullscreen();
        return;
      } catch {
        // Use the expanded in-page mode when browser fullscreen is unavailable.
      }
    }
    setExpanded((current) => !current);
  };

  if (!robotContext) {
    if (inventoryLoading) {
      return (
        <Box sx={{ maxWidth: 1500, mx: "auto", p: { xs: 1.5, md: 3 } }}>
          <PageHeader eyebrow="SMART FACTORY · ROBOT VIEWER" title="Loading machine" subtitle="Loading the selected factory's robot monitoring data." />
          <CircularProgress size={28} />
        </Box>
      );
    }
    if (inventoryError) {
      return (
        <Box sx={{ maxWidth: 1500, mx: "auto", p: { xs: 1.5, md: 3 } }}>
          <PageHeader eyebrow="SMART FACTORY · ROBOT VIEWER" title="Unable to load machines" subtitle="Robot monitoring data could not be loaded for the selected factory." />
          <Alert severity="error">Please refresh the page or return to the line dashboard.</Alert>
          <Button sx={{ mt: 2 }} variant="contained" onClick={() => navigate(SMART_FACTORY_PATH)}>Return to line dashboard</Button>
        </Box>
      );
    }
    return (
      <Box sx={{ maxWidth: 1500, mx: "auto", p: { xs: 1.5, md: 3 } }}>
        <PageHeader eyebrow="SMART FACTORY · ROBOT VIEWER" title="Robot not found" subtitle="This robot ID is not present in the current inventory." />
        <Button variant="contained" onClick={() => navigate(SMART_FACTORY_PATH)}>Return to line dashboard</Button>
      </Box>
    );
  }

  const { robot, line, factory } = robotContext;
  const updateFactorySelection = (factoryCode) => {
    if (factoryCode && factoryCode !== selectedFactoryCode) {
      dispatch(setParam({ params: { Factory: factoryCode } }));
    }
  };
  const navigateToRobot = (id) => {
    const context = inventory.getRobotContext(id);
    updateFactorySelection(context?.factory?.code);
    navigate(`${SMART_FACTORY_PATH}/robots/${id}`);
  };
  const navigateToLine = (id) => {
    const selectedLine = inventory.getLineById(id);
    const selectedFactory = selectedLine ? inventory.getFactoryById(selectedLine.factoryId) : null;
    updateFactorySelection(selectedFactory?.code);
    navigate(`${SMART_FACTORY_PATH}/lines/${id}`);
  };
  const navigateToFactoryLines = (id) => {
    const selectedFactory = inventory.getFactoryById(id);
    updateFactorySelection(selectedFactory?.code);
    navigate(SMART_FACTORY_PATH);
  };
  const backToLine = () => {
    updateFactorySelection(factory.code);
    navigate(`${SMART_FACTORY_PATH}/lines/${line.id}`);
  };
  const pageContainerSx = fullscreenFallback ? {
    position: "fixed", inset: 0, zIndex: 1600, bgcolor: "background.default", p: 1.5, overflow: "auto",
  } : { maxWidth: 1800, mx: "auto", p: { xs: 1, md: 2.5 } };

  return (
    <Box sx={pageContainerSx}>
      <AppBreadcrumbs items={[
        { label: "Smart Factory", to: SMART_FACTORY_PATH },
        { label: factory.name, to: SMART_FACTORY_PATH },
        { label: line.name, to: `${SMART_FACTORY_PATH}/lines/${line.id}` },
        { label: robot.code },
      ]} />
      <Box ref={viewerRef} sx={{ minHeight: "calc(100vh - 210px)", bgcolor: "background.default", ...(fullscreenActive ? { p: 2, overflow: "auto" } : {}) }}>
        <Stack direction={{ xs: "column", lg: "row" }} spacing={1.5} alignItems="stretch">
          {!fullscreenFallback && (
            <RobotTree
              inventory={inventory}
              robotContext={robotContext}
              collapsed={collapsed}
              onSelectRobot={navigateToRobot}
              onSelectLine={navigateToLine}
              onSelectFactory={navigateToFactoryLines}
            />
          )}
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Paper variant="outlined" sx={{ p: { xs: 1.5, md: 2 }, borderRadius: 3, mb: 1.5, borderColor: "divider", boxShadow: 2, bgcolor: "background.conponent" }}>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} alignItems={{ xs: "stretch", md: "center" }} justifyContent="space-between">
                <Box sx={{ minWidth: 0 }}>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Typography variant="overline" color="primary.main" fontWeight={800}>{robot.code}</Typography>
                    <RobotStatusChip robot={robot} />
                  </Stack>
                  <Typography variant="h5" component="h1" sx={{ fontWeight: 750 }}>{robot.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{robot.model || "Model not specified"} · {factory.name} / {line.name}</Typography>
                </Box>
                <Stack direction="row" flexWrap="wrap" useFlexGap spacing={0.5} justifyContent={{ xs: "flex-start", md: "flex-end" }}>
                  <Tooltip title={collapsed ? "Show asset navigation" : "Hide asset navigation"}>
                    <IconButton aria-label={collapsed ? "Show asset navigation" : "Hide asset navigation"} onClick={() => setCollapsed((value) => !value)}><MenuOpenRoundedIcon /></IconButton>
                  </Tooltip>
                  <Tooltip title="Reload monitoring view">
                    <span><IconButton aria-label="Reload monitoring view" disabled={!embedUrl || urlStatus === "disabled"} onClick={() => setReloadKey((value) => value + 1)}><RefreshRoundedIcon /></IconButton></span>
                  </Tooltip>
                  <Tooltip title="Open monitoring page in a new tab">
                    <span><IconButton aria-label="Open monitoring page in a new tab" disabled={!embedUrl || urlStatus === "disabled"} component="a" href={embedUrl || undefined} target="_blank" rel="noopener noreferrer"><OpenInNewRoundedIcon /></IconButton></span>
                  </Tooltip>
                  <Tooltip title={fullscreenActive || fullscreenFallback ? "Exit expanded view" : "Expand viewer"}>
                    <IconButton aria-label={fullscreenActive || fullscreenFallback ? "Exit expanded view" : "Expand viewer"} onClick={handleFullscreen}>{fullscreenActive || fullscreenFallback ? <FullscreenExitRoundedIcon /> : <FullscreenRoundedIcon />}</IconButton>
                  </Tooltip>
                  <Button size="small" variant="outlined" startIcon={<ArrowBackRoundedIcon />} onClick={backToLine}>Back to line</Button>
                </Stack>
              </Stack>
            </Paper>

            {isPlaceholderMonitoringUrl(rawUrl) && (
              <Alert severity="warning" variant="outlined" sx={{ borderRadius: 2.5, mb: 1.5, bgcolor: "background.conponent" }}>
                This is a mock URL under <strong>.invalid</strong>, not a live robot monitoring source. Replace it in the data layer to connect this robot.
              </Alert>
            )}

            {urlStatus === "disabled" ? (
              <Alert severity="info" variant="outlined" sx={{ borderRadius: 2.5, mb: 1.5, bgcolor: "background.conponent" }}>This robot entry is disabled. Enable it in the robot inventory to display its monitoring page.</Alert>
            ) : !safeUrl ? (
              <Alert severity="warning" variant="outlined" sx={{ borderRadius: 2.5, mb: 1.5, bgcolor: "background.conponent" }}>
                No valid HTTP or HTTPS monitoring URL is configured for this robot. Add an approved URL in the repository data to enable the viewer.
              </Alert>
            ) : null}

            {safeUrl && urlStatus !== "disabled" ? (
              <Paper variant="outlined" sx={{ borderRadius: 3, overflow: "hidden", borderColor: "divider", boxShadow: 3, bgcolor: "background.conponent" }}>
                <Box sx={{ px: 1.5, py: 1, display: "flex", alignItems: "center", gap: 1, borderBottom: "1px solid", borderColor: "divider", bgcolor: "background.conponent" }}>
                  <LinkRoundedIcon fontSize="small" color="primary" />
                  <Typography variant="caption" color="text.secondary" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{embedUrl || rawUrl}</Typography>
                </Box>
                <Box sx={{ minHeight: { xs: 420, md: "calc(100vh - 350px)" }, position: "relative", bgcolor: "#fff" }}>
                  <iframe
                    key={`${robot.id}-${reloadKey}`}
                    title={`${robot.name} monitoring page`}
                    src={embedUrl}
                    sandbox="allow-scripts allow-same-origin"
                    referrerPolicy="no-referrer"
                    style={{ display: "block", width: "100%", height: "100%", minHeight: "inherit", border: 0, background: "#fff" }}
                  />
                </Box>
                <Box sx={{ px: 1.5, py: 1, borderTop: "1px solid", borderColor: "divider" }}>
                  <Typography variant="caption" color="text.secondary">If the page does not appear in the iframe, use the new-tab button to open it through the application server. An iframe load is not an indication of robot operating status.</Typography>
                </Box>
              </Paper>
            ) : (
              <Paper variant="outlined" sx={{ minHeight: 360, display: "grid", placeItems: "center", p: 4, textAlign: "center", borderRadius: 3, borderColor: "divider", boxShadow: 2, bgcolor: "background.conponent" }}>
                <Box>
                  <PrecisionManufacturingOutlinedIcon sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
                  <Typography variant="h6" fontWeight={700}>Monitoring view unavailable</Typography>
                  <Typography color="text.secondary" sx={{ maxWidth: 480, mx: "auto", mt: 0.5 }}>The robot record is available, but a usable monitoring page is not configured.</Typography>
                </Box>
              </Paper>
            )}
          </Box>
        </Stack>
      </Box>
      {fullscreenFallback && <Button variant="contained" sx={{ position: "fixed", top: 10, right: 16, zIndex: 1700 }} startIcon={<FullscreenExitRoundedIcon />} onClick={() => setExpanded(false)}>Exit expanded view</Button>}
    </Box>
  );
};

export default RobotViewer;
