import { Configuration } from '../interpreter/Configuration';
import { FiniteLoop } from './FiniteLoop';
import { Statement, StatementPosition } from './Statement';
import { StatementSequence } from './StatementSequence';

export interface AssignmentOperand {
    readonly sign: 1 | -1;
    readonly valueOrVariableIdentifier: number | string;
}

/**
 * Handles all sorts of assignments with one or many operands
 */
export class Assignment extends Statement {
    /**
     * @param operands List of operands that get summed up. This way for example double assignments and constant assignments are supported.
     */
    public constructor(
        position: StatementPosition,
        public readonly destinationVariableIdentifier: string,
        public readonly operands: AssignmentOperand[]
    ) {
        super(
            position,
            new Set(
                operands
                    .map((operand) => operand.valueOrVariableIdentifier)
                    .filter(
                        (operand) => typeof operand === 'string'
                    ) as string[]
            )
        );
    }

    public *execute(
        initialConfiguration: Configuration
    ): Generator<Configuration, void> {
        let value = 0;
        for (const operand of this.operands) {
            const operandValue =
                typeof operand.valueOrVariableIdentifier === 'string'
                    ? initialConfiguration.getValue(
                          operand.valueOrVariableIdentifier
                      )
                    : operand.valueOrVariableIdentifier;
            value = Math.max(0, value + operand.sign * operandValue);
        }

        const newValue = Math.max(0, value);
        const variables = {
            ...initialConfiguration.variables,
            [this.destinationVariableIdentifier]: newValue,
        };

        yield new Configuration(this, variables);
    }

    public toString(tabs: number): string {
        const indent = '\t'.repeat(tabs);
        return (
            `${indent}${this.destinationVariableIdentifier} := ` +
            this.operands.flatMap(operand => {
                return [
                    (operand.sign === 1 ? "+" : "-"),
                    operand.valueOrVariableIdentifier,
                ];
            }).join(" ")
        );
    }

    public macroExpanded(): Statement {
        const i0 = this.operands[0]?.valueOrVariableIdentifier;
        const i1 = this.operands[1]?.valueOrVariableIdentifier;
        const s1 = this.operands[1]?.sign;
        const dest = this.destinationVariableIdentifier;

        if(typeof i0 === "string" && typeof i1 === "number")
            return this;
        // x := y
        if(typeof i0 === "string" && i1 === undefined)
            return new Assignment(this.position, dest, [
                { sign: 1, valueOrVariableIdentifier: i0 },
                { sign: 1, valueOrVariableIdentifier: 0 }
            ]);
        // x := y + z   or   x := y - z
        if(typeof i0 === "string" && typeof i1 === "string")
            return new StatementSequence([
                // x := y
                new Assignment(this.position, dest, [
                    { sign: 1, valueOrVariableIdentifier: i0 }
                ]),
                // x := x + z   or   x := x - z
                new FiniteLoop(this.position,
                    new Assignment(this.position, dest, [
                        { sign: 1, valueOrVariableIdentifier: dest },
                        { sign: s1, valueOrVariableIdentifier: i1 }
                    ]),
                    i1
                )
            ]);
        // x := n
        if(typeof i0 === "number" && i1 === undefined)
            return new StatementSequence([
                // x := 0
                new FiniteLoop(this.position, 
                    new Assignment(this.position, dest, [
                        { sign: 1, valueOrVariableIdentifier: dest },
                        { sign: -1, valueOrVariableIdentifier: 1 }
                    ]),
                    dest
                ),
                // x := x + n
                new Assignment(this.position, dest, [
                    { sign: 1, valueOrVariableIdentifier: dest },
                    { sign: 1, valueOrVariableIdentifier: i0 }
                ]),
            ]);
        throw new Error(`Other Assignment shorthands should not exist: ${i0}(${typeof i0}) ${i1}(${typeof i1})`);
    }

    public getChildren(): Statement[] {
        return [];
    }
}
