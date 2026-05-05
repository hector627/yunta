import fs from "node:fs";
import { runtime } from "./../runtime/runtime.js";
import { compile } from "./compile.js";
import { EngineError } from "./../errors/EngineError.js";
import { validateOptions } from "./validateOptions.js";
import { Cache as MemoryCache } from "./../cache/Cache.js";

export function engine({
	loader,
	cache,
	ttl,
	dev = false,
	watch = false,
	watchDebounce = 50, // ms
	...opts
}) {
	// Validar opciones en archivo aparte (para dar orden)
	validateOptions({ loader, cache, ttl, dev, watch, watchDebounce, opts });

	// Caché interna (por nombre)
	const internalCache = cache || new MemoryCache();
	// Mapear dependencias | child -> Set([parent])
	const dependentsMap = new Map();
	// Mapear watchers | path -> { watcher, templateName }
	const watchedFiles = new Map();
	// Mapear debounces | path -> timeoutId
	const debounceTimers = new Map();

	function trackDependency(parent, child) {
		if (!dependentsMap.has(child)) {
			dependentsMap.set(child, new Set());
		}

		dependentsMap.get(child).add(parent);
	}

	function invalidateCascade(name, visited = new Map()) {
		// Evitar loops
		if (visited.has(name)) {
			return;
		}

		visited.set(name);

		internalCache.delete(name);

		// Buscar dependencias
		const dependents = dependentsMap.get(name);

		if (dependents) {
			for (const dep of dependents) {
				invalidateCascade(dep, visited);
			}
		}
	}

	function registerWatch(path, templateName) {
		if (!watch || !path) {
			return;
		}

		// Evitar duplicados
		if (watchedFiles.has(path)) {
			return;
		}

		// Crear watcher
		const watcher = fs.watch(path, eventType => {
			// Tratar todos los eventos por igual

			// debounce
			if (debounceTimers.has(path)) {
				clearTimeout(debounceTimers.get(path));
			}

			const timer = setTimeout(() => {
				debounceTimers.delete(path);

				// Invalidación automática
				engine.invalidate(templateName);
			}, watchDebounce);

			debounceTimers.set(path, timer);
		});

		// Registrar el watcher
		watchedFiles.set(path, {
			watcher,
			templateName
		});
	}

	function closeWatchers() {
		// Cerrar watchers
		for (const { watcher } of watchedFiles.values()) {
			watcher.close();
		}

		watchedFiles.clear();

		// Limpiar debounce
		for (const timer of debounceTimers.values()) {
			clearTimeout(timer);
		}

		debounceTimers.clear();
	}

	function render(name, data = {}, stack = []) {
		// Detectar ciclo
		if (stack.includes(name)) {
			throw new EngineError(`Circular include detected: ${name}`);
		}

		stack.push(name);

		let renderFn;

		// MODO DESARROLLO
		if (dev) {
			// Obtener del loader
			const { input, ext, path } = loader(name) ?? {};

			// Validar que exista
			if (typeof input !== "string") {
				throw new EngineError(`Template '${name}' not found`);
			}

			// Registrar watcher
			registerWatch(path, name);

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

				//Registrar watcher
				registerWatch(path, name);

				const fileName = name + ext;

				renderFn = compile(input, fileName);

				// Guardar en caché
				internalCache.set(name, renderFn, { ttl });
			}
		}

		const runtimeWithInclude = {
			...runtime,
			include(childName, ctx) {
				const parent = stack[stack.length - 1];

				trackDependency(parent, childName);

				return render(childName, ctx, stack);
			}
		};

		const result = renderFn(data, runtimeWithInclude);

		stack.pop(name);

		return result;
	}

	// Invalidación puntual
	function invalidate(name) {
		invalidateCascade(name);
	}

	// Limpiar todo
	function clearCache() {
		internalCache.clear();
		dependentsMap.clear();
		closeWatchers();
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
