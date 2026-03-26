import runWeightedSession, { buildOptions } from "./rrlms_shared.js";

export const options = buildOptions([
  { duration: "5m", target: 20 },
  { duration: "20m", target: 20 },
  { duration: "5m", target: 0 },
]);
export default runWeightedSession;
