import { Configuration } from '../interpreter/Configuration';
import { Assignment } from './Assignment';
import { FiniteLoop } from './FiniteLoop';
import { Statement, StatementPosition } from './Statement';
import { StatementSequence } from './StatementSequence';

export class Branch extends Statement {
    public constructor(
        position: StatementPosition,
        public readonly innerStatement: Statement,
        public readonly branchVariableIdentifier: string,
        public readonly skipBranchValue: number
    ) {
        super(position, new Set([branchVariableIdentifier]));
        innerStatement.parent = this;
    }

    public *execute(initialConfiguration: Configuration) {
        yield 'branchStart';

        if (
            initialConfiguration.getValue(this.branchVariableIdentifier) !==
            this.skipBranchValue
        ) {
            const generator = this.innerStatement.execute(initialConfiguration);
            // Propagate to inner statement
            for (const newConfiguration of generator) {
                yield newConfiguration;
            }
        }
    }

    public toString(tabs: number): string {
        const indent = '\t'.repeat(tabs);
        return (
            `${indent}IF ${this.branchVariableIdentifier} != ${this.skipBranchValue} THEN\n` +
            `${this.innerStatement.toString(tabs + 1)}\n` +
            `${indent}END`
        );
    }

    public macroExpanded(): Statement {
        const helper_name = "HELPER";
        // IF x != 0 THEN P END
        return new StatementSequence([
            // y := y - 1 (in case IF_HELPER was previously set to 1)
            new Assignment(this.position, helper_name, [
                { sign: 1, valueOrVariableIdentifier: helper_name },
                { sign: -1, valueOrVariableIdentifier: 1 }
            ]),
            // LOOP x DO y := 1 END
            new FiniteLoop(this.position,
                // y := 1
                new StatementSequence([
                    // y := 0
                    new FiniteLoop(this.position, 
                        new Assignment(this.position, helper_name, [
                            { sign: 1, valueOrVariableIdentifier: helper_name },
                            { sign: -1, valueOrVariableIdentifier: 1 }
                        ]),
                        helper_name
                    ),
                    // y := y + 1
                    new Assignment(this.position, helper_name, [
                        { sign: 1, valueOrVariableIdentifier: helper_name },
                        { sign: 1, valueOrVariableIdentifier: 1 }
                    ]),
                ]),
                this.branchVariableIdentifier,
            ),
            new FiniteLoop(this.position,
                this.innerStatement.macroExpanded(),
                helper_name
            )
        ]);
    }

    public getChildren(): Statement[] {
        return [this.innerStatement];
    }
}
