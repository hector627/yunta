export class TemplateError extends Error {
	constructor(message, path = null) {
		message = path ? `${message}\n at '${path}'` : message;

		// Pasar message formateado a super
		super(`${message}\n`);

		// Obtener nombre de clase
		this.name = this.constructor.name;

		// "Limpiar" stack trace
		if ("captureStackTrace" in Error) {
			Error.captureStackTrace(this, this.constructor);
		}
	}
}
