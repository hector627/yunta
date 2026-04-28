import { runtime } from "./../runtime/runtime.js";
import { compile } from "./compile.js";
import { EngineError } from "./../errors/EngineError.js";

export function engine({ loader }) {
	// Verificar que loader sea una función
	if (!loader || typeof loader !== "function") {
		throw new EngineError(`Loader function is required`);
	}

	function render(name, data = {}) {
		let renderFn;

		// Obtener del loader
		const { input, ext, path } = loader(name) ?? {};

		// Validar que exista
		if (typeof input !== "string") {
			throw new EngineError(`Template '${name}' not found`);
		}

		const fileName = name + ext;

		// Compilar
		renderFn = compile(input, fileName);

		// Ejecutar
		return renderFn(data, runtime);
	}

	const engine = {
		render,
		compile
	};

	return engine;
}
