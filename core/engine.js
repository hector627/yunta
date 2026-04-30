import { runtime } from "./../runtime/runtime.js";
import { compile } from "./compile.js";
import { EngineError } from "./../errors/EngineError.js";
import { Cache as MemoryCache } from "./../cache/Cache.js";

export function engine({ loader, cache, ttl, dev = false }) {
	// Verificar que loader sea una función
	if (!loader || typeof loader !== "function") {
		throw new EngineError(`Loader function is required`);
	}

	// Caché interna (por nombre)
	const internalCache = cache || new MemoryCache();

	function render(name, data = {}) {
		let renderFn;

		// MODO DESARROLLO
		if (dev) {
			// Obtener del loader
			const { input, ext, path } = loader(name) ?? {};

			// Validar que exista
			if (typeof input !== "string") {
				throw new EngineError(`Template '${name}' not found`);
			}

			const fileName = name + ext;

			// Compilar
			renderFn = compile(input, fileName);
		} else {
			// MODO NORMAL (producción)
			renderFn = internalCache.get(name);

			if (!renderFn) {
				// Obtener del loader
				const { input, ext, path } = loader(name) ?? {};

				if (typeof input !== "string") {
					throw new EngineError(`Template '${name}' not found`);
				}

				const fileName = name + ext;

				renderFn = compile(input, fileName);

				// Guardar en caché
				internalCache.set(name, renderFn, { ttl });
			}
		}

		const result = renderFn(data, runtime);

		return result;
	}

	// Invalidación puntual
	function invalidate(name) {
		internalCache.delete(name);
	}

	// Limpiar todo
	function clearCache() {
		internalCache.clear();
	}

	// API
	const engine = {
		render,
		invalidate,
		clearCache,
		compile
	};

	return engine;
}
