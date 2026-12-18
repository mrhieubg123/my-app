const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function setupProxy(app) {
  const monitoringTarget = "http://10.228.114.109:8787";

  // The Robot Central viewer requests these root-level APIs from its iframe.
  // Proxy only its known endpoints so the rest of React A's /api routes stay
  // routed to their existing backends. The WebSocket carries live robot data.
  // app.use(
  //   createProxyMiddleware("/ws", {
  //     target: monitoringTarget,
  //     changeOrigin: true,
  //     ws: true,
  //   })
  // );

  // Forward the app's /robot-monitoring/* path to the monitoring site's root.
  // Using an explicit HPM context and rewrite avoids sending the proxy prefix
  // to the upstream service.
  app.use(
    createProxyMiddleware("/robot-monitoring", {
      target: monitoringTarget,
      changeOrigin: true,
      ws: true,
      pathRewrite: { "^/robot-monitoring": "" },
    })
  );
};
