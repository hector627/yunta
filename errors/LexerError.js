import { TemplateUIError } from "./TemplateUIError.js";

export class LexerError extends TemplateUIError {
	constructor(message, line, column, input, file) {
		super(message, line, column, input, file);
		this.name = "LexicalError";
	}
}
