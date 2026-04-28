import { TemplateUIError } from "./TemplateUIError.js";

export class CompilerError extends TemplateUIError {
	constructor(message, line, column, input, file) {
		super(message, line, column, input, file);
		this.name = "SemanticError";
	}
}
