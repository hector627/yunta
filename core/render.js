import { compile } from "./compile.js";
import { runtime } from "./../runtime/runtime.js";

export function render(input, data) {
	return compile(input)(data, runtime);
}
