import { useContext } from "react";
import { ExecutionManagerContext } from "../../../..";
import { StaticDraftJSEditor } from "../draftJSEditor/StaticDraftJSEditor";

export function MacroExpansion() {
    const executionManager = useContext(ExecutionManagerContext);

    return (
        <StaticDraftJSEditor
            programText={executionManager?.getProgram().rootStatement.toString(0) ?? ""}
        />
    );
}