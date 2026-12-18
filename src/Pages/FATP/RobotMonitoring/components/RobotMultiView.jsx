import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import PrecisionManufacturingOutlinedIcon from "@mui/icons-material/PrecisionManufacturingOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { getMonitoringEmbedUrl, getRobotUrlStatus, getSafeMonitoringUrl, isPlaceholderMonitoringUrl } from "../data/robotRepository";
import { RobotStatusChip } from "./Shared";

const RobotMultiViewTile = ({ robot, onOpen }) => {
  const [reloadKey, setReloadKey] = useState(0);
  const safeUrl = getSafeMonitoringUrl(robot.viewUrl);
  const embedUrl = getMonitoringEmbedUrl(robot.viewUrl);
  const status = getRobotUrlStatus(robot);
  const placeholder = isPlaceholderMonitoringUrl(robot.viewUrl);
  const hasError = Number(robot.CURRENT_STATUS ?? robot.current_status) === 3;
  const errorName = String(robot.error_name ?? robot.ERROR_NAME ?? robot.Error_Name ?? "").trim() || "Error details unavailable";

  return (
    <Card variant="outlined" sx={{ overflow: "hidden", borderRadius: 3, borderColor: "divider", boxShadow: 2, bgcolor: "background.conponent", transition: "box-shadow 160ms ease, transform 160ms ease", "&:hover": { boxShadow: 5, transform: "translateY(-2px)" } }}>
      <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ mb: 1.25 }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="overline" color="primary.main" fontWeight={800} lineHeight={1.3} noWrap>{robot.code}</Typography>
            <Typography variant="subtitle1" fontWeight={750} noWrap>{robot.name} · {robot.model || "Model not specified"}</Typography>
          </Box>
          <RobotStatusChip robot={robot} />
        </Stack>

        <Box sx={{ height: 48, mb: 1.25 }}>
          {hasError && (
            <Alert
              severity="error"
              sx={{
                height: "100%",
                boxSizing: "border-box",
                py: 0,
                alignItems: "center",
                overflow: "hidden",
                borderRadius: 2,
                "& .MuiAlert-icon": { py: 0 },
                "& .MuiAlert-message": { minWidth: 0, py: 0, overflow: "hidden" },
              }}
            >
              <Typography variant="body2" fontWeight={700} noWrap title={errorName}>{errorName}</Typography>
            </Alert>
          )}
        </Box>

        <Box sx={{ height: { xs: 220, md: 285 }, position: "relative", overflow: "hidden", border: "1px solid", borderColor: "divider", borderRadius: 2, bgcolor: "background.conponent" }}>
          {placeholder ? (
            <Box sx={{ height: "100%", p: 2, display: "grid", placeItems: "center", textAlign: "center" }}>
              <Box>
                <PrecisionManufacturingOutlinedIcon sx={{ fontSize: 36, color: "text.disabled", mb: 0.5 }} />
                <Typography fontWeight={700}>Mock monitoring URL</Typography>
                <Typography variant="body2" color="text.secondary">Replace the reserved .invalid URL with this robot’s approved source.</Typography>
              </Box>
            </Box>
          ) : status === "disabled" ? (
            <Box sx={{ height: "100%", p: 2, display: "grid", placeItems: "center", textAlign: "center" }}>
              <Typography color="text.secondary">This robot entry is disabled.</Typography>
            </Box>
          ) : !safeUrl ? (
            <Box sx={{ height: "100%", p: 2, display: "grid", placeItems: "center", textAlign: "center" }}>
              <Typography color="text.secondary">No valid monitoring URL is configured.</Typography>
            </Box>
          ) : (
            <iframe
              key={`${robot.id}-${reloadKey}`}
              title={`${robot.name} monitoring preview`}
              src={embedUrl}
              sandbox="allow-scripts allow-same-origin"
              referrerPolicy="no-referrer"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, background: "#fff" }}
            />
          )}
        </Box>

        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1 }}>
          <Typography variant="caption" color="text.secondary">Iframe display does not indicate operating status.</Typography>
          <Stack direction="row" spacing={0.5}>
            <IconButton size="small" aria-label={`Reload ${robot.code} preview`} disabled={!embedUrl || status === "disabled" || placeholder} onClick={() => setReloadKey((value) => value + 1)}>
              <RefreshRoundedIcon fontSize="small" />
            </IconButton>
            <Button size="small" endIcon={<OpenInNewRoundedIcon />} onClick={onOpen}>Viewer</Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

const RobotMultiView = ({ robots, onOpenRobot, page, pageSize, onPageChange }) => {
  const pageCount = Math.max(1, Math.ceil(robots.length / pageSize));
  const visibleRobots = robots.slice((page - 1) * pageSize, page * pageSize);

  return (
    <Box>
      <Alert severity="info" variant="outlined" sx={{ mb: 1.5, borderRadius: 2.5, boxShadow: 1, bgcolor: "background.conponent" }}>
        Showing up to {pageSize} monitoring panels at once. Use the viewer button for a larger view. Remote sites may restrict iframe embedding.
      </Alert>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))", lg: "repeat(3, minmax(0, 1fr))" }, gap: 2 }}>
        {visibleRobots.map((robot) => <RobotMultiViewTile key={robot.id} robot={robot} onOpen={() => onOpenRobot(robot.id)} />)}
      </Box>
      {pageCount > 1 && (
        <Stack direction={{ xs: "column", sm: "row" }} alignItems="center" justifyContent="space-between" spacing={1.5} sx={{ mt: 2 }}>
          <Typography variant="body2" color="text.secondary">Page {page} of {pageCount} · only visible robot panels are mounted</Typography>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button size="small" variant="outlined" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</Button>
            <Button size="small" variant="outlined" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>Next</Button>
          </Box>
        </Stack>
      )}
    </Box>
  );
};

export default RobotMultiView;
