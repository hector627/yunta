import { TemplateUIError } from "./TemplateUIError.js";

export class ParserError extends TemplateUIError {
	constructor(message, line, column, input, file) {
		super(message, line, column, input, file);
		this.name = "SyntaxError";
	}
}
