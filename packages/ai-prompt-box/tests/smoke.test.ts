import { describe, expect, it } from "vitest";
import { AI_PROMPT_BOX_VERSION } from "../src/index.js";

describe("ai-prompt-box scaffold smoke", () => {
	it("exports placeholder version", () => {
		expect(AI_PROMPT_BOX_VERSION).toBe("0.1.0");
	});
});
