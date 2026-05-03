import { Lexer } from "./../lexer/Lexer.js";
import { Parser } from "./../parser/Parser.js";
import { Compiler } from "./../compiler/Compiler.js";

const cache = new Map();

export function compile(input, filename = "anonymous") {
	// Revisar caché
	if (cache.has(input)) {
		return cache.get(input);
	}

	const lexer = new Lexer(input, filename);
	const tokens = lexer.tokenize();

	const parser = new Parser(tokens, input, filename);
	const AST = parser.parse();

	const compiler = new Compiler(AST, input, filename);
	// Función interna (requiere runtime)
	const internalFn = compiler.compile();

	//Envolver función (API limpia)
	const finalFn = function (data, runtime) {
		return internalFn(data, runtime);
	};

	// Guardar en caché (por template)
	cache.set(input, finalFn);

	return finalFn;
}
