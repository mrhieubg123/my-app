import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  CircularProgress,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import GridViewOutlinedIcon from "@mui/icons-material/GridViewOutlined";
import ViewModuleOutlinedIcon from "@mui/icons-material/ViewModuleOutlined";
import TableRowsOutlinedIcon from "@mui/icons-material/TableRowsOutlined";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { createRobotInventory, getRobotMonitoring, getRobotUrlStatus } from "./data/robotRepository";
import { AppBreadcrumbs, EmptyState, FilterPanel, PageHeader, ReadOnlyNotice, RobotCard, RobotStatusChip, SMART_FACTORY_PATH } from "./components/Shared";
import RobotMultiView from "./components/RobotMultiView";

const MULTI_VIEW_PAGE_SIZE = 6;

const LineDashboard = () => {
  const { lineId } = useParams();
  const navigate = useNavigate();
  const selectedFactoryCode = useSelector((state) => state.param.params.Factory);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [view, setView] = useState("multi");
  const [multiViewPage, setMultiViewPage] = useState(1);
  const [machines, setMachines] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(true);
  const [inventoryError, setInventoryError] = useState(false);
  const inventory = useMemo(() => createRobotInventory(machines), [machines]);
  const factory = useMemo(() => inventory.factories.find((item) => item.code.toLowerCase() === String(selectedFactoryCode || "").toLowerCase()) || null, [inventory, selectedFactoryCode]);
  const availableLines = useMemo(() => factory ? inventory.getLinesByFactory(factory.id) : [], [inventory, factory]);
  const routeLine = lineId ? inventory.getLineById(lineId) : null;
  let line = availableLines[0] || null;
  if (lineId) {
    if (!routeLine) line = null;
    else if (routeLine.factoryId === factory?.id) line = routeLine;
  }
  const robots = useMemo(() => inventory.getRobotsByLine(line?.id), [inventory, line?.id]);
  const query = search.trim().toLocaleLowerCase();

  useEffect(() => {
    let active = true;
    let requestInFlight = false;
    setMachines([]);
    setInventoryError(false);
    setInventoryLoading(true);

    if (!selectedFactoryCode) {
      setInventoryLoading(false);
      return () => { active = false; };
    }

    const refreshMonitoring = async () => {
      if (requestInFlight) return;
      requestInFlight = true;
      try {
        const data = await getRobotMonitoring(selectedFactoryCode);
        if (active) {
          setMachines(data);
          setInventoryError(false);
        }
      } catch {
        if (active) setInventoryError(true);
      } finally {
        requestInFlight = false;
        if (active) setInventoryLoading(false);
      }
    };

    refreshMonitoring();
    const intervalId = window.setInterval(refreshMonitoring, 5000);

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [selectedFactoryCode]);

  const filteredRobots = useMemo(() => robots.filter((robot) => {
    const matchesSearch = !query || `${robot.code} ${robot.name} ${robot.model} ${robot.description}`.toLocaleLowerCase().includes(query);
    const matchesStatus = statusFilter === "all" || getRobotUrlStatus(robot) === statusFilter;
    return matchesSearch && matchesStatus;
  }), [robots, query, statusFilter]);
  const multiViewOffset = (multiViewPage - 1) * MULTI_VIEW_PAGE_SIZE;
  const multiViewVisibleCount = Math.min(MULTI_VIEW_PAGE_SIZE, Math.max(filteredRobots.length - multiViewOffset, 0));

  useEffect(() => {
    if (lineId && line && lineId !== line.id) {
      navigate(`${SMART_FACTORY_PATH}/lines/${line.id}`, { replace: true });
    }
  }, [lineId, line, navigate]);

  if (!factory || !line) {
    if (inventoryLoading) {
      return (
        <Box sx={{ maxWidth: 1500, mx: "auto", p: { xs: 1.5, md: 3 } }}>
          <PageHeader eyebrow="SMART FACTORY" title="Loading machines" subtitle={`Loading robot monitoring data for ${selectedFactoryCode || "the selected factory"}.`} />
          <CircularProgress size={28} />
        </Box>
      );
    }
    if (inventoryError) {
      return (
        <Box sx={{ maxWidth: 1500, mx: "auto", p: { xs: 1.5, md: 3 } }}>
          <PageHeader eyebrow="SMART FACTORY" title="Unable to load machines" subtitle={`Robot monitoring data could not be loaded for ${selectedFactoryCode || "the selected factory"}.`} />
          <Alert severity="error">Please refresh the page or select the factory again.</Alert>
        </Box>
      );
    }
    return (
      <Box sx={{ maxWidth: 1500, mx: "auto", p: { xs: 1.5, md: 3 } }}>
        <PageHeader eyebrow="SMART FACTORY" title="Production line not found" subtitle="The requested line ID is not in the current inventory." />
        <Button onClick={() => navigate(SMART_FACTORY_PATH)}>Return to line dashboard</Button>
      </Box>
    );
  }

  const configuredCount = robots.filter((robot) => getRobotUrlStatus(robot) === "configured").length;
  const openRobot = (robotId) => navigate(`${SMART_FACTORY_PATH}/robots/${robotId}`);

  return (
    <Box sx={{ maxWidth: 1600, mx: "auto", p: { xs: 1.5, md: 3 } }}>
      <AppBreadcrumbs items={[
        { label: "Smart Factory", to: SMART_FACTORY_PATH },
        { label: factory.name, to: SMART_FACTORY_PATH },
        { label: line.name },
      ]} />
      <PageHeader
        eyebrow={`${factory.code} · ${line.code}`}
        title={line.name}
        subtitle={`${factory.name} · Browse robot assets and their monitoring URL configuration.`}
        actions={<Button variant="outlined" onClick={() => navigate(SMART_FACTORY_PATH)}>Choose another line</Button>}
      />

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(3, 1fr)" }, gap: 1.5, mb: 2.5 }}>
        <Card variant="outlined" sx={{ p: 2, borderRadius: 3, borderColor: "divider", boxShadow: 1, bgcolor: "background.conponent" }}><Typography variant="h5" fontWeight={750}>{robots.length}</Typography><Typography variant="body2" color="text.secondary">Registered robots</Typography></Card>
        <Card variant="outlined" sx={{ p: 2, borderRadius: 3, borderColor: "divider", boxShadow: 1, bgcolor: "background.conponent" }}><Typography variant="h5" fontWeight={750}>{configuredCount}</Typography><Typography variant="body2" color="text.secondary">Configured monitoring URLs</Typography></Card>
        <Card variant="outlined" sx={{ p: 2, borderRadius: 3, borderColor: "divider", boxShadow: 1, bgcolor: "background.conponent", gridColumn: { xs: "1 / -1", md: "auto" } }}><Typography variant="h5" fontWeight={750}>{line.code}</Typography><Typography variant="body2" color="text.secondary">Production line code</Typography></Card>
      </Box>

      <FilterPanel>
        <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 240 } }}>
          <InputLabel id="line-select-label">Production line</InputLabel>
          <Select
            labelId="line-select-label"
            value={line.id}
            label="Production line"
            sx={{ bgcolor: "background.conponent" }}
            onChange={(event) => navigate(`${SMART_FACTORY_PATH}/lines/${event.target.value}`)}
          >
            {availableLines.map((availableLine) => (
              <MenuItem key={availableLine.id} value={availableLine.id}>
                {availableLine.code} · {availableLine.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          size="small"
          value={search}
          onChange={(event) => { setSearch(event.target.value); setMultiViewPage(1); }}
          placeholder="Search code, robot, or model"
          inputProps={{ "aria-label": "Search robots" }}
          sx={{ flex: 1, minWidth: { xs: "100%", sm: 250 }, bgcolor: "background.conponent" }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> }}
        />
        <FormControl size="small" sx={{ minWidth: 190 }}>
          <InputLabel id="robot-status-filter-label">URL configuration</InputLabel>
          <Select labelId="robot-status-filter-label" value={statusFilter} label="URL configuration" sx={{ bgcolor: "background.conponent" }} onChange={(event) => { setStatusFilter(event.target.value); setMultiViewPage(1); }}>
            <MenuItem value="all">All entries</MenuItem>
            <MenuItem value="configured">URL configured</MenuItem>
            <MenuItem value="missing">URL missing</MenuItem>
            <MenuItem value="disabled">Entry disabled</MenuItem>
          </Select>
        </FormControl>
        <ToggleButtonGroup size="small" exclusive value={view} onChange={(_, nextView) => nextView && setView(nextView)} aria-label="Robot display mode">
          <ToggleButton value="multi" aria-label="Multi-view" title="Multi-view" sx={{ bgcolor: "background.conponent" }}><GridViewOutlinedIcon fontSize="small" /></ToggleButton>
          <ToggleButton value="grid" aria-label="Grid view" title="Grid view" sx={{ bgcolor: "background.conponent" }}><ViewModuleOutlinedIcon fontSize="small" /></ToggleButton>
          <ToggleButton value="table" aria-label="Table view" title="Table view" sx={{ bgcolor: "background.conponent" }}><TableRowsOutlinedIcon fontSize="small" /></ToggleButton>
        </ToggleButtonGroup>
      </FilterPanel>

      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>{view === "multi" ? "Robot monitoring multi-view" : "Robots"}</Typography>
        <Typography variant="body2" color="text.secondary">
          {view === "multi"
            ? `Showing ${multiViewVisibleCount} monitor panels of ${filteredRobots.length}`
            : `Showing ${filteredRobots.length} of ${robots.length}`}
        </Typography>
      </Stack>

      {!filteredRobots.length ? (
        <EmptyState title="No robots match these filters" description="Change the search text or URL configuration filter to see more entries." />
      ) : view === "multi" ? (
        <RobotMultiView
          robots={filteredRobots}
          onOpenRobot={openRobot}
          page={multiViewPage}
          pageSize={MULTI_VIEW_PAGE_SIZE}
          onPageChange={setMultiViewPage}
        />
      ) : view === "grid" ? (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))", xl: "repeat(4, minmax(0, 1fr))" }, gap: 1.5, mb: 2.5 }}>
          {filteredRobots.map((robot) => <RobotCard key={robot.id} robot={robot} onOpen={() => openRobot(robot.id)} />)}
        </Box>
      ) : (
        <TableContainer component={Card} variant="outlined" sx={{ borderRadius: 3, mb: 2.5, borderColor: "divider", boxShadow: 2, bgcolor: "background.conponent" }}>
          <Table size="small" aria-label={`${line.name} robots`}>
            <TableHead><TableRow><TableCell>Robot code</TableCell><TableCell>Name</TableCell><TableCell>Model</TableCell><TableCell>URL configuration</TableCell><TableCell align="right">Action</TableCell></TableRow></TableHead>
            <TableBody>
              {filteredRobots.map((robot) => (
                <TableRow key={robot.id} hover sx={{ cursor: "pointer" }} onClick={() => openRobot(robot.id)}>
                  <TableCell sx={{ fontWeight: 700 }}>{robot.code}</TableCell>
                  <TableCell>{robot.name}</TableCell>
                  <TableCell>{robot.model}</TableCell>
                  <TableCell><RobotStatusChip robot={robot} /></TableCell>
                  <TableCell align="right"><Button size="small" onClick={(event) => { event.stopPropagation(); openRobot(robot.id); }}>Open viewer</Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <ReadOnlyNotice />
    </Box>
  );
};

export default LineDashboard;
