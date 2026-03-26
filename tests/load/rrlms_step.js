import runWeightedSession, { buildOptions } from "./rrlms_shared.js";

export const options = buildOptions([
  { duration: "2m", target: 5 },
  { duration: "2m", target: 15 },
  { duration: "2m", target: 30 },
  { duration: "2m", target: 50 },
  { duration: "2m", target: 0 },
]);
export default runWeightedSession;
