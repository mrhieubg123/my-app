import React, { memo, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Outlet } from "react-router-dom";
import { setParam } from "../../../Redux/Actions/paramSlice";

export { default as LineDashboard } from "./LineDashboard";
export { default as RobotViewer } from "./RobotViewer";

const RobotMonitoring = () => {
  const dispatch = useDispatch();
  const page = useSelector((state) => state.param.page);
  useEffect(() => {
    if (page?.dep === "smart-factory" && page?.page_name === "robotmonitoring") return;
    dispatch(setParam({ page: { dep: "smart-factory", page_name: "robotmonitoring" } }));
  }, [dispatch, page?.dep, page?.page_name]);
  return <Outlet />;
};

export default memo(RobotMonitoring);
