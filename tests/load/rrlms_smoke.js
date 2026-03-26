import runWeightedSession, { buildOptions } from "./rrlms_shared.js";

export const options = buildOptions([
  { duration: "20s", target: 5 },
  { duration: "20s", target: 10 },
  { duration: "20s", target: 0 },
]);
export default runWeightedSession;
