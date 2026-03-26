import runWeightedSession, { buildOptions } from "./rrlms_shared.js";

export const options = buildOptions([
  { duration: "1m", target: 10 },
  { duration: "1m", target: 100 },
  { duration: "1m", target: 100 },
  { duration: "1m", target: 10 },
  { duration: "1m", target: 0 },
]);
export default runWeightedSession;
