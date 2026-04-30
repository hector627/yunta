import { ParserError } from "./../errors/ParserError.js";

export class Parser {
	constructor(tokens, input, filename = "anonymous") {
		this.tokens = tokens;
		this.input = input;
		this.filename = filename;
		this.position = 0;
	}

	parse() {
		const program = {
			type: "Program",
			body: []
		};

		while (this.peek().type !== "EOF") {
			const token = this.parseNode();

			program.body.push(token);
		}

		return program;
	}

	parseNode() {
		const token = this.peek();

		// Validar else sin if
		if (token.type === "ELSE") {
			this.error(`Unexpected else without matching if`, token);
		}
		// Validar endif sin if
		if (token.type === "ENDIF") {
			this.error(`Unexpected endif without matching if`, token);
		}

		if (token.type === "TEXT") {
			return this.parseText();
		}
		if (token.type === "OPEN_DELIMITER") {
			return this.parseInterpolation();
		}
		if (token.type === "IF") {
			return this.parseIf();
		}
		if (token.type === "INCLUDE") {
			return this.parseInclude();
		}

		this.error(`Unexpected token '${token.type}'`, token);
	}

	parseText() {
		const token = this.advance();

		return this.createNode("Text", { value: token.value }, token);
	}

	parseInterpolation(typeOpen) {
		const startToke = this.peek();
		this.expect("OPEN_DELIMITER");

		const expression = this.parseExpression();

		this.expect("CLOSE_DELIMITER");
		const endToken = this.peek();

		return this.createNode(
			"Interpolation",
			{ expression },
			startToke,
			endToken
		);
	}
	parseExpression() {
		const token = this.peek();

		if (token.type === "IDENTIFIER") {
			return this.parseMemberExpression();
		}
		if (token.type === "CLOSE_DELIMITER" || token.type === "RPARENT") {
			const closing = token.type === "CLOSE_DELIMITER" ? "{{ }}" : "(( ))";

			this.error(`Missing identifier between ${closing}`, token);
		}

		this.error(
			`Unexpected token ${token?.type.toLowerCase()}. Expected an identifier o member expression.`,
			token
		);
	}
	parseMemberExpression() {
		const startToken = this.peek();
		let endToken,
			hasDot = false;

		let object = this.parseIdentifier();

		while (this.peek()?.type === "DOT") {
			hasDot = true;
			const dotToken = this.peek();

			// Saltar .
			this.advance();

			const next = this.peek();

			if (!next || next.type !== "IDENTIFIER") {
				this.error(`Expected identifier after '.'`, dotToken);
			}

			endToken = this.peek();
			const property = this.parseIdentifier();

			object = {
				type: "MemberExpression",
				object,
				property
			};
		}

		if (hasDot) {
			return {
				...object,
				loc: {
					start: startToken.loc.start,
					end: endToken.loc.end ?? startToken.loc.end
				}
			};
		}

		return object;
	}
	parseIdentifier() {
		const token = this.expect("IDENTIFIER");

		return this.createNode("Identifier", { name: token.value }, token);
	}

	parseIf() {
		// Obtener token if para manejo de errores
		const startToken = this.peek();
		let endToken;

		this.expect("IF");
		this.expect("LPAREN");

		if (this.peek()?.type === "RPAREN") {
			this.error(`Missing condition in if norm`, startToken);
		}

		const condition = this.parseExpression();

		this.expect("RPAREN");

		let hasElse = false,
			close = false,
			alternate = null;

		const consequent = [];

		while (this.peek().type !== "EOF") {
			if (this.peek().type === "ELSE") {
				if (hasElse) {
					this.error(`Multiple |>else in the same if norm`, this.peek());
				}

				hasElse = true;

				// Consumir else
				this.advance();

				alternate = [];
				// continue;
			}

			if (this.peek().type === "ENDIF") {
				endToken = this.peek();

				// Consumir endif
				this.advance();

				close = true;
				break;
			}

			const node = this.parseNode();

			if (hasElse) {
				alternate.push(node);
			} else {
				consequent.push(node);
			}
		}

		if (!close) {
			this.error(`Unclosed if norm`, startToken);
		}

		return this.createNode(
			"IfNorm",
			{ condition, consequent, alternate },
			startToken,
			endToken
		);
	}

	parseInclude() {
		const startToken = this.peek();
		let endToken;

		this.expect("INCLUDE");

		let token;

		if (this.peek()?.type === "LPAREN") {
			// Saltar (
			this.advance();

			token = this.advance();

			// Saltar )
			this.expect("RPAREN");

			endToken = this.peek();
		} else {
			token = this.advance();

			endToken = this.peek();
		}

		return this.createNode(
			"Include",
			{ name: token.value },
			startToken,
			endToken
		);
	}

	createNode(type, props, startToken, endToken = null) {
		return {
			type,
			...props,
			loc: {
				start: startToken.loc.start,
				end: endToken ? endToken?.loc.end : startToken.loc.end
			}
		};
	}

	error(message, token) {
		let {
			loc: {
				start: { line, column }
			}
		} = token;

		column = token.type === "STRING" ? column : column + 1;

		throw new ParserError(message, line + 1, column, this.input, this.filename);
	}

	peek(offset = 0) {
		return this.tokens[this.position + offset];
	}
	advance() {
		return this.tokens[this.position++];
	}
	expect(type) {
		const token = this.peek();

		if (!token || token.type !== type) {
			const found = token ? token.type.toLowerCase() : "end of input";

			this.error(
				`Expected ${type.toLowerCase} but found ${found} instead`,
				token ?? this.tokens[this.tokens.length - 1]
			);
		}

		return this.advance();
	}
}
