import { CompilerError } from "./../errors/CompilerError.js";

export class Compiler {
	constructor(ast, input, filename) {
		this.ast = ast;
		this.input = input;
		this.filename = filename;
	}

	compile() {
		const body = this.generate(this.ast);

		return new Function(
			"data",
			"runtime",
			`
			let output = ""
			let value = ""
			let ctx = data

			const { get, escape, include } = runtime;

			${body}

			return output;
			`
		);
	}

	generate(node) {
		if (node.type === "Program") {
			return this.generateProgram(node);
		}
		if (node.type === "Text") {
			return this.generateText(node);
		}
		if (node.type === "Interpolation") {
			return this.generateInterpolation(node);
		}
		if (node.type === "IfNorm") {
			return this.generateIfNorm(node);
		}
		if (node.type === "Include") {
			return this.generateInclude(node);
		}

		this.error(
			`Unsupported node type '${node.type}'. This might be an internal engine error or a feature not yet implemented.`,
			node
		);
	}
	generateProgram(nodes) {
		return nodes.body.map(node => this.generate(node)).join("\n");
	}

	generateText(node) {
		return `output += ${JSON.stringify(node.value)}`;
	}

	generateInterpolation(node) {
		const path = this.generateExpression(node.expression);
		return `
			value = get(ctx, ${JSON.stringify(path)});
			output += escape(value ?? "");
		`;
	}
	generateExpression(node) {
		if (node.type === "Identifier") {
			return this.generateIdentifier(node);
		}
		if (node.type === "MemberExpression") {
			return this.generateMemberExpression(node);
		}

		this.error(
			`Unknown expression type '${node.type}'. Expected Identifier or MemberExpression.`,
			node
		);
	}
	generateIdentifier(node) {
		return node.name;
	}
	generateMemberExpression(node) {
		const object = this.generateExpression(node.object);
		const property = this.generateIdentifier(node.property);

		return `${object}.${property}`;
	}

	generateIfNorm(node) {
		const condition = this.generateExpression(node.condition);

		const consequent = node.consequent.map(n => this.generate(n)).join("\n");

		if (!node.alternate) {
			return `
			if(get(ctx, ${JSON.stringify(condition)})){
				${consequent}
			}`;
		}

		const alternate = node.alternate.map(n => this.generate(n)).join("\n");

		return `
		if(get(ctx, ${JSON.stringify(condition)})){
			${consequent}
		}else{
			${alternate}
		}`;
	}

	generateInclude(node) {
		return `output += include("${node.name}", ctx)\n`;
	}

	error(message, node) {
		let {
			loc: {
				start: { line, column }
			}
		} = node;

		column = node.type === "String" ? column : column + 1;

		throw new CompilerError(
			message,
			line + 1,
			column,
			this.input,
			this.filename
		);
	}
}
