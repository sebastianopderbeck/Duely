import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { MotionGlobalConfig } from "framer-motion";

afterEach(() => {
  cleanup();
});

MotionGlobalConfig.skipAnimations = true;
