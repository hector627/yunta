export class TemplateUIError extends Error {
	constructor(message, line, column, input, file = "anonymous") {
		const pointedError = TemplateUIError.getPointedError(line, column, input);

		// Pasar mensaje formateado a super
		super(`${message} (in ${file}:${line}:${column})\n${pointedError}\n`);

		// Obtener nombre de clase
		this.name = this.constructor.name;

		// "Limpiar" stack trace
		if ("captureStackTrace" in Error) {
			Error.captureStackTrace(this, this.constructor);
		}
	}

	static getPointedError(line, column, input) {
		const lines = input.split("\n");
		const errorLine = lines[line - 1] || "";
		// Obtener columna del error
		const indentation = " ".repeat(column - 1);
		const pointer = `${indentation}^`;
		// Saltar line(espacio)|(espacio), ej: (10 | )
		const jumps = " ".repeat(String(line).length + 3);

		return `${line} | ${errorLine}\n${jumps}${pointer}`;
	}
}
