import React from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardActionArea,
  Chip,
  Link as MuiLink,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import PrecisionManufacturingOutlinedIcon from "@mui/icons-material/PrecisionManufacturingOutlined";
import { getRobotUrlStatus } from "../data/robotRepository";

export const SMART_FACTORY_PATH = "/FATP/smart-factory";

export const PageHeader = ({ eyebrow, title, subtitle, actions, compact = false }) => (
  <Stack
    direction={{ xs: "column", sm: "row" }}
    alignItems={{ xs: "stretch", sm: "center" }}
    justifyContent="space-between"
    spacing={2}
    sx={{ mb: compact ? 2 : 3 }}
  >
    <Box>
      {eyebrow && (
        <Typography variant="overline" color="primary.main" sx={{ fontWeight: 800, letterSpacing: 1.5 }}>
          {eyebrow}
        </Typography>
      )}
      <Typography variant={compact ? "h5" : "h4"} component="h1" sx={{ fontWeight: 750, letterSpacing: -0.5 }}>
        {title}
      </Typography>
      {subtitle && <Typography color="text.secondary" sx={{ mt: 0.5 }}>{subtitle}</Typography>}
    </Box>
    {actions && <Stack direction="row" spacing={1} flexWrap="wrap">{actions}</Stack>}
  </Stack>
);

export const AppBreadcrumbs = ({ items }) => (
  <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 1.5 }}>
    {items.map((item, index) => {
      const isLast = index === items.length - 1;
      return item.to && !isLast ? (
        <MuiLink key={`${item.label}-${index}`} component={RouterLink} to={item.to} underline="hover" color="inherit" variant="body2">
          {item.label}
        </MuiLink>
      ) : (
        <Typography key={`${item.label}-${index}`} variant="body2" color={isLast ? "text.primary" : "text.secondary"} fontWeight={isLast ? 650 : 400}>
          {item.label}
        </Typography>
      );
    })}
  </Breadcrumbs>
);

export const MetricCard = ({ label, value, detail, icon: Icon = PrecisionManufacturingOutlinedIcon }) => {
  const theme = useTheme();
  return (
    <Card variant="outlined" sx={{ height: "100%", borderRadius: 3, borderColor: "divider", bgcolor: "background.conponent", boxShadow: 1, transition: "box-shadow 160ms ease", "&:hover": { boxShadow: 3 } }}>
      <Stack direction="row" alignItems="center" spacing={2} sx={{ p: 2.25 }}>
        <Box sx={{ width: 46, height: 46, borderRadius: 2.5, bgcolor: `${theme.palette.primary.main}18`, color: "primary.main", display: "grid", placeItems: "center", flexShrink: 0 }}>
          <Icon />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h5" sx={{ fontWeight: 750, lineHeight: 1.1 }}>{value}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{label}</Typography>
          {detail && <Typography variant="caption" color="text.secondary">{detail}</Typography>}
        </Box>
      </Stack>
    </Card>
  );
};

export const RobotStatusChip = ({ robot }) => {
  const status = getRobotUrlStatus(robot);
  const content = {
    configured: { label: "URL configured", color: "success" },
    missing: { label: "URL missing", color: "warning" },
    disabled: { label: "Entry disabled", color: "default" },
  }[status];
  return <Chip size="small" variant="outlined" color={content.color} label={content.label} sx={{ bgcolor: "background.conponent" }} />;
};

export const RobotCard = ({ robot, onOpen }) => (
  <Card variant="outlined" sx={{ height: "100%", borderRadius: 3, borderColor: "divider", bgcolor: "background.conponent", boxShadow: 1, transition: "box-shadow 160ms ease, transform 160ms ease", "&:hover": { boxShadow: 5, transform: "translateY(-2px)" } }}>
    <CardActionArea onClick={onOpen} sx={{ p: 2, height: "100%", display: "flex", alignItems: "stretch", textAlign: "left" }}>
      <Stack spacing={1.5} sx={{ width: "100%" }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, lineHeight: 1.4 }}>{robot.code}</Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{robot.name}</Typography>
          </Box>
          <PrecisionManufacturingOutlinedIcon color="primary" />
        </Stack>
        <Typography variant="body2" color="text.secondary">{robot.model || "Model not specified"}</Typography>
        <Box sx={{ mt: "auto", pt: 0.5 }}><RobotStatusChip robot={robot} /></Box>
      </Stack>
    </CardActionArea>
  </Card>
);

export const LineCard = ({ line, factory, robotCount, configuredCount, onOpen }) => (
  <Card variant="outlined" sx={{ height: "100%", borderRadius: 3, borderColor: "divider", bgcolor: "background.conponent", boxShadow: 1, transition: "box-shadow 160ms ease, transform 160ms ease", "&:hover": { boxShadow: 5, transform: "translateY(-2px)" } }}>
    <CardActionArea onClick={onOpen} sx={{ p: 2.25, height: "100%", textAlign: "left" }}>
      <Stack spacing={1.5}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
          <Box>
            <Typography variant="overline" color="primary.main" sx={{ fontWeight: 800 }}>{factory?.code} · {line.code}</Typography>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>{line.name}</Typography>
            <Typography variant="body2" color="text.secondary">{factory?.name}</Typography>
          </Box>
          <AccountTreeOutlinedIcon color="primary" />
        </Stack>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip size="small" label={`${robotCount} robots`} />
          <Chip size="small" variant="outlined" label={`${configuredCount} URLs configured`} />
        </Stack>
        <Button size="small" endIcon={<ArrowForwardRoundedIcon />} sx={{ alignSelf: "flex-start", mt: 0.5, px: 0 }}>
          Open production line
        </Button>
      </Stack>
    </CardActionArea>
  </Card>
);

export const EmptyState = ({ title, description, action }) => (
  <Box sx={{ border: "1px dashed", borderColor: "divider", borderRadius: 3, p: { xs: 3, sm: 5 }, textAlign: "center", bgcolor: "background.conponent", boxShadow: 1 }}>
    <Typography variant="h6" sx={{ fontWeight: 700 }}>{title}</Typography>
    <Typography color="text.secondary" sx={{ mt: 0.75, mb: action ? 2 : 0 }}>{description}</Typography>
    {action}
  </Box>
);

export const ReadOnlyNotice = ({ children }) => (
  <Alert severity="info" variant="outlined" sx={{ borderRadius: 2.5, alignItems: "center", boxShadow: 1, bgcolor: "background.conponent" }}>
    {children || "This module displays configured monitoring pages only. It does not issue robot or machine commands."}
  </Alert>
);

export const FilterPanel = ({ children }) => (
  <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", alignItems: "center", p: 1.5, mb: 2, border: "1px solid", borderColor: "divider", borderRadius: 3, bgcolor: "background.conponent", boxShadow: 1 }}>
    {children}
  </Box>
);

