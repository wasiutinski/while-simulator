import { Configuration } from '../interpreter/Configuration';
import { Loop } from './Loop';
import { Statement, StatementPosition } from './Statement';

export class WhileLoop extends Loop {
    public constructor(
        position: StatementPosition,
        innerStatement: Statement,
        public readonly loopVariableIdentifier: string,
        public readonly breakValue: number
    ) {
        super(position, new Set([loopVariableIdentifier]), innerStatement);
        innerStatement.parent = this;
    }

    public *execute(initialConfiguration: Configuration) {
        yield 'whileLoopStart';

        let configuration = initialConfiguration;
        while (
            configuration.getValue(this.loopVariableIdentifier) !==
            this.breakValue
        ) {
            // Execute inner loop statement
            const generator = this.innerStatement.execute(configuration);
            // Propagate all generated configurations
            for (const newConfiguration of generator) {
                yield newConfiguration;
                if (newConfiguration instanceof Configuration) {
                    configuration = newConfiguration;
                }
            }
        }

        yield 'whileLoopEnd';
    }

    public toString(tabs: number): string {
        const indent = '\t'.repeat(tabs);
        return (
            `${indent}\nWHILE ${this.loopVariableIdentifier} != ${this.breakValue} DO\n` +
            `${this.innerStatement.toString(tabs + 1)}\n` +
            `${indent}END`
        );
    }

    public macroExpanded(): Statement {
        return new WhileLoop(
            this.position,
            this.innerStatement.macroExpanded(),
            this.loopVariableIdentifier,
            this.breakValue,
        );
    }
}
