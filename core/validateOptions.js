import { EngineError } from "./../errors/EngineError.js";

export function validateOptions(options = {}) {
	const allowed = new Set([
		"loader",
		"cache",
		"ttl",
		"dev",
		"watch",
		"watchDebounce"
	]);
	const errors = [];
	const { loader, cache, ttl, dev, watch, watchDebounce } = options;

	function msgAndType(prop, message) {
		return `'${prop}' ${message}, received: ${typeof options[prop]}`;
	}

	if (options.opts) {
		Object.keys(options.opts).forEach(option => {
			if (!allowed.has(option)) {
				errors.push(`unknown option '${option}'`);
			}
		});
	}

	// Verificar que loader sea una función
	if (!loader || typeof loader !== "function") {
		errors.push(msgAndType("loader", `must be a function`));
	}

	if (cache !== undefined && typeof cache !== "object") {
		errors.push(msgAndType("cache", `must be an object`));
	}

	// Verificar que ttl sea un entero mayor a 0
	if (ttl !== undefined && (!Number.isInteger(ttl) || ttl < 0)) {
		errors.push(`'ttl' must be an integer greater than 0`);
	}

	if (dev !== undefined && typeof dev !== "boolean") {
		errors.push(msgAndType("dev", `must be an boolean`));
	}

	// Verificar que se use ttl siempre que el modo no sea desarrollo
	if (dev === true && ttl) {
		errors.push(`'ttl' has no effect when dev is true`);
	}

	if (watch !== undefined && typeof watch !== "boolean") {
		errors.push(msgAndType("watch", `must be a boolean`));
	}

	if (
		watchDebounce !== undefined &&
		(!Number.isInteger(watchDebounce) || watchDebounce < 0)
	) {
		errors.push(`'watchDebounce' must be an integer greater than 0`);
	}

	if (errors.length) {
		throw new EngineError(
			`Invalidate Configuration \n- ${errors.join("\n- ")}`
		);
	}
}
