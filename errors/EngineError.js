import { TemplateError } from "./TemplateError.js";

export class EngineError extends TemplateError {
	constructor(message, path) {
		super(message, path);
		this.name = "RuntimeError";
	}
}
